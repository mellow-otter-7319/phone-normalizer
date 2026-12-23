// Fastest Phone Normalizer: one pass over the input bytes, no strings per line.
// Implements the seven steps and the 46-code table from the competition rules.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).find((f) => f.endsWith(".in"));
const buf = readFileSync(inDir + "/" + name);
const len = buf.length;
// Worst case: an empty line (1 byte) becomes "INVALID\n" (8 bytes).
const out = Buffer.allocUnsafe(len * 8 + 16);
let o = 0;

// Packed table indexed by calling code: (lengthMask << 1) | trunkFlag,
// where bit L of lengthMask is set when a national number may have L digits.
const T = new Int32Array(1000);
const rows = [
  [1,0,10],[20,1,8,9,10],[27,1,9],[30,0,10],[31,1,9],[32,1,8,9],[33,1,9],
  [34,0,9],[39,0,6,7,8,9,10,11],[40,1,9],[41,1,9],[44,1,9,10],[45,0,8],
  [46,1,7,8,9],[47,0,8],[48,0,9],[49,1,6,7,8,9,10,11],[51,1,8,9],[52,0,10],
  [55,1,10,11],[56,0,9],[60,1,8,9,10],[61,1,9],[64,1,8,9,10],[65,0,8],
  [66,1,8,9],[81,1,9,10],[82,1,8,9,10],[84,1,9,10],[86,1,10,11],[90,1,10],
  [91,1,10],[92,1,9,10],[94,1,9],[212,1,9],[234,1,8,10],[254,1,9],[351,0,9],
  [353,1,7,8,9],[380,1,9],[420,0,9],[852,0,8],[886,1,8,9],[966,1,9],
  [971,1,8,9],[972,1,8,9],
];
for (const r of rows) {
  let mask = 0;
  for (let i = 2; i < r.length; i++) mask |= 1 << r[i];
  T[r[0]] = (mask << 1) | r[1];
}

const d = new Uint8Array(64); // digits of the current line, values 0-9
const INV = [73, 78, 86, 65, 76, 73, 68, 10]; // "INVALID\n"

let a = 0;
while (a < len) {
  let b = buf.indexOf(10, a);
  if (b === -1) b = len;
  let end = b;
  if (end > a && buf[end - 1] === 13) end--; // CR of a CR LF line ending

  // Steps 1-2 in one scan: collect digits / plus / noise until the first
  // letter or '#', which starts the extension tail.
  let n = 0, plus = 0, bad = 0, i = a;
  for (; i < end; i++) {
    const c = buf[i];
    if (c >= 48 && c <= 57) { if (n < 64) d[n] = c - 48; n++; }
    else if (c === 32 || c === 9 || c === 45 || c === 46 || c === 47 || c === 40 || c === 41) {}
    else if (c === 43) { if (plus || n) bad = 1; plus = 1; }
    else if (c === 35 || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)) break;
    else { bad = 1; break; }
  }
  if (!bad && i < end) {
    // Step 1: the tail must be marker, blanks, 1-6 digits, blanks, end.
    let p = i;
    const c0 = buf[p] | 32;
    if (buf[p] === 35) p++;
    else if (c0 === 120) p++; // x
    else if (c0 === 101 && p + 2 < end && (buf[p + 1] | 32) === 120 && (buf[p + 2] | 32) === 116) {
      // ext, ext. or extension
      if (p + 8 < end + 1 && p + 9 <= end &&
          (buf[p + 3] | 32) === 101 && (buf[p + 4] | 32) === 110 &&
          (buf[p + 5] | 32) === 115 && (buf[p + 6] | 32) === 105 &&
          (buf[p + 7] | 32) === 111 && (buf[p + 8] | 32) === 110) p += 9;
      else { p += 3; if (p < end && buf[p] === 46) p++; }
    } else bad = 1;
    if (!bad) {
      while (p < end && (buf[p] === 32 || buf[p] === 9)) p++;
      let ext = 0;
      while (p < end && buf[p] >= 48 && buf[p] <= 57) { p++; ext++; }
      while (p < end && (buf[p] === 32 || buf[p] === 9)) p++;
      if (ext < 1 || ext > 6 || p !== end) bad = 1;
    }
  }

  // Step 3: international prefix.
  let s = 0, nanp = 0;
  if (!bad) {
    if (n === 0 || n > 20) bad = 1;
    else if (plus) s = 0;
    else if (d[0] === 0 && d[1] === 0) s = 2;
    else if (d[0] === 0 && d[1] === 1 && d[2] === 1) s = 3;
    else if (d[0] === 0) bad = 1;
    else if (n === 10 && d[0] >= 2) nanp = 1;
    else s = 0;
  }

  if (bad) {
    for (let k = 0; k < 8; k++) out[o++] = INV[k];
  } else if (nanp) {
    out[o++] = 43; out[o++] = 49;
    for (let k = 0; k < 10; k++) out[o++] = 48 + d[k];
    out[o++] = 10;
  } else {
    // Step 4: calling code (no code is a prefix of another).
    let code = 0, cl = 0, entry = 0;
    if (s < n && d[s] === 1) { code = 1; cl = 1; entry = T[1]; }
    else if (s + 1 < n && d[s] !== 0) {
      const v2 = d[s] * 10 + d[s + 1];
      entry = T[v2];
      if (entry) { code = v2; cl = 2; }
      else if (s + 2 < n) {
        const v3 = v2 * 10 + d[s + 2];
        entry = T[v3];
        if (entry) { code = v3; cl = 3; }
      }
    }
    let ns = s + cl;
    if (!entry) bad = 1;
    else {
      // Step 5: drop one trunk 0 where the table gives one.
      if ((entry & 1) && ns < n && d[ns] === 0) ns++;
      // Step 6: national length and first digit.
      const nl = n - ns;
      if (nl < 0 || nl > 15 || !((entry >> 1) & (1 << nl))) bad = 1;
      else if (code !== 39 && d[ns] === 0) bad = 1;
      else if (code === 1 && d[ns] < 2) bad = 1;
    }
    if (bad) {
      for (let k = 0; k < 8; k++) out[o++] = INV[k];
    } else {
      // Step 7: +, calling code, national number.
      out[o++] = 43;
      for (let k = s; k < s + cl; k++) out[o++] = 48 + d[k];
      for (let k = ns; k < n; k++) out[o++] = 48 + d[k];
      out[o++] = 10;
    }
  }
  a = b + 1;
}

writeFileSync(outDir + "/" + name.slice(0, -3) + ".out", out.subarray(0, o));

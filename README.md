# Fastest Phone Normalizer

![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![make.fun](https://img.shields.io/badge/make.fun-bounty-000000)

Entry for the make.fun bounty
[Fastest Phone Normalizer](https://make.fun/c/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984).

Reads the single `.in` file in `/input` (or `$MAKEFUN_INPUT_DIR`), normalizes
each messy international phone number to E.164 form — or `INVALID` — following
the competition's seven steps and 46-calling-code table (extensions dropped,
`+` / `00` / `011` prefixes, trunk zeros, Italy keeping its leading 0,
ten-digit no-prefix numbers read as North American), and writes the answers
to the matching `.out` file in `/output` (or `$MAKEFUN_OUTPUT_DIR`).

`main.ts` is a one-line import of `s.mjs`, which makes a single pass over the
input bytes into a preallocated output buffer: no per-line strings, no regex,
no dependencies, fully offline.

Run locally:

```sh
MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.

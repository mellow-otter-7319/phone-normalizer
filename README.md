# Fastest Phone Normalizer

[![make.fun · u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/mellow-otter-7319/phone-normalizer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/mellow-otter-7319/phone-normalizer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)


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

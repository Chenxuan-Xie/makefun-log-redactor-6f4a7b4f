# Log Secret Redactor

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Chenxuan-Xie/makefun-log-redactor-6f4a7b4f/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Chenxuan-Xie/makefun-log-redactor-6f4a7b4f/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

`main.ts` reads the single log file in `$MAKEFUN_INPUT_DIR` (falling
back to `/input`) and writes it to the matching `.out` file in
`$MAKEFUN_OUTPUT_DIR` (falling back to `/output`) with, in order,
API keys replaced by `[KEY]`, email addresses by `[EMAIL]`, and
16-digit card sequences by `[CARD]`, every other byte unchanged.

Method: keys and cards use the brief's patterns directly. Emails are
found by scanning for `@` rather than with the brief's regex, whose
local part is retried at every word character; the scan takes the
maximal local-character run before each `@` and ends the match after
the letter run following the rightmost qualifying dot in the domain
run, which is where the greedy regex backtracks to. The log is
handled as a latin1 string, one character per byte, so non-ASCII
bytes pass through exactly.

Run locally with `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` set to
directories holding one `.in` file, then `node main.ts`.

# One Line of Advice for a Fresh Start

[![make.fun bounty](https://make.fun/badge/u-quick-wren-74-4139-one-line-anyone-advice-for-a-b84a39eb.svg)](https://make.fun/bounty/u-quick-wren-74-4139-one-line-anyone-advice-for-a-b84a39eb)
[![make.fun rank](https://make.fun/badge/u-quick-wren-74-4139-one-line-anyone-advice-for-a-b84a39eb/h05meigames/advice-fresh-start-01/rank.svg)](https://make.fun/bounty/u-quick-wren-74-4139-one-line-anyone-advice-for-a-b84a39eb)
[![make.fun reward](https://make.fun/badge/u-quick-wren-74-4139-one-line-anyone-advice-for-a-b84a39eb/h05meigames/advice-fresh-start-01/reward.svg)](https://make.fun/bounty/u-quick-wren-74-4139-one-line-anyone-advice-for-a-b84a39eb)

One original line of advice for someone starting over, built for the
[make.fun bounty "One Line, Anyone: Advice for a Fresh Start"](https://make.fun/bounty/u-quick-wren-74-4139-one-line-anyone-advice-for-a-b84a39eb).

## The sentence

> Tonight, put one thing you are done carrying by the door, and in the morning leave without picking it back up.

110 characters. A fresh start as a small ritual you can do tonight: name one
thing you are done carrying, put it by the door, and walk out without it in
the morning. Warm rather than lecturing, specific rather than vague, and
fresh — no journeys, no new chapters, no silver linings, no "start small".

## How it works

`main.ts` (Node, stdlib-only, deterministic) writes that single line to
`/output/entry.txt` (or `$MAKEFUN_OUTPUT_DIR/entry.txt` when set), never into
the repository. The gate is satisfied: UTF-8, 1–120 characters, one line,
exactly one sentence, not only whitespace — and the program re-reads the file
and asserts it is byte-identical to the validated sentence before exiting.

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
cat out/entry.txt
```

## Play it

Try the bounty yourself: https://make.fun/r/0ene8b3q

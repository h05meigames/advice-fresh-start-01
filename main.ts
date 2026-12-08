// advice-fresh-start-01 — main.ts (v5)
// Bounty: https://make.fun/bounty/u-quick-wren-74-4139-one-line-anyone-advice-for-a-b84a39eb
// "One Line, Anyone: Advice for a Fresh Start" — one line of advice for a
// fresh start, written to entry.txt. Runs under plain `node main.ts`
// (Node >= 22 type stripping). Only node:fs / node:path, no dependencies,
// no network, deterministic.
//
// Gate (validate): 1-120 chars by code point; not only whitespace; single
// line (no \r or \n); no leading/trailing whitespace; exactly one sentence —
// exactly one of . ! ? and it must be the last character. Every gate failure
// throws an Error whose message starts with "gate: ".
//
// History (condensed):
// v1: "Start tomorrow by doing one small thing differently, and let that one
//   change be enough for day one." (99 chars) — generic self-help instruction,
//   no warmth, no specific insight about beginning again.
// v2: sentence replaced by the door ritual below — one concrete act (put one
//   thing by the door tonight, leave without it in the morning); starting over
//   framed as setting something down, not adding something on; no journey,
//   chapter, or silver-lining language.
// v3: fail fast — validate(SENTENCE) once up front, before the output-dir
//   retry loop, so a bad sentence never creates an output dir.
// v4: atomic write — entry.txt is written to a same-dir temp file and moved
//   into place with renameSync, so a crash can never leave a partial entry.
// v5: structure split — the old single outputDir() (validate + loop + write +
//   read-back assert all in one body) is now validate() + tryWriteDir(dir) +
//   outputDir(). Behaviour, sentence, and gate messages are unchanged.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "Tonight, put one thing you are done carrying by the door, and in the morning leave without picking it back up.";

function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > 120) {
    throw new Error("gate: text must be 1-120 characters long");
  }
  if (text.trim().length === 0) {
    throw new Error("gate: text must not be only whitespace");
  }
  if (text.includes("\r") || text.includes("\n")) {
    throw new Error("gate: text must be a single line");
  }
  if (text !== text.trim()) {
    throw new Error("gate: text must not have leading or trailing whitespace");
  }
  const terminators = chars.filter((c) => c === "." || c === "!" || c === "?");
  if (terminators.length !== 1 || ![".", "!", "?"].includes(chars[chars.length - 1])) {
    throw new Error("gate: text must be exactly one sentence");
  }
}

// Try one output directory: create it, atomically write entry.txt, and read
// it back to prove the bytes on disk match the sentence exactly. Returns the
// directory on success; throws on any failure.
function tryWriteDir(dir: string): string {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  const temp = join(dir, `.entry.txt.tmp-${process.pid}`);
  writeFileSync(temp, SENTENCE, "utf8");
  renameSync(temp, target);
  if (readFileSync(target, "utf8") !== SENTENCE) {
    throw new Error(`entry.txt read-back mismatch in ${dir}`);
  }
  return dir;
}

// Validate once, then try each candidate output directory in order until one
// accepts the write. Throws listing every per-directory error if none do.
function outputDir(): string {
  validate(SENTENCE);
  const candidates = [
    process.env.MAKEFUN_OUTPUT_DIR,
    process.env.OUTPUT_DIR,
    "/output",
    "./output",
  ].filter((d): d is string => typeof d === "string" && d.length > 0);
  const errors: string[] = [];
  for (const dir of candidates) {
    try {
      return tryWriteDir(dir);
    } catch (error) {
      errors.push(`${dir}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  throw new Error(
    `could not write entry.txt in any output directory: ${errors.join("; ")}`,
  );
}

const dir = outputDir();
console.log(`wrote ${dir}/entry.txt (${[...SENTENCE].length} chars)`);

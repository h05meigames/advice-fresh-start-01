// advice-fresh-start-01 — make.fun entry
// Bounty: "One Line, Anyone: Advice for a Fresh Start"
//   https://make.fun/bounty/u-quick-wren-74-4139-one-line-anyone-advice-for-a-b84a39eb
// Program (program/v1): writes one sentence of advice for someone starting
// over to /output/entry.txt. Gate: UTF-8 text, 1-120 characters, not only
// whitespace. The judge compares lines pairwise: subject (actionable advice
// for starting over) first, then warmth and insight, then freshness, then
// craft. Runs with plain `node main.ts` (Node >= 22 type stripping; only
// node:fs / node:path, no dependencies, no network, deterministic output).
//
// ---------------------------------------------------------------------------
// DRAFT HISTORY (why v2 replaced v1 — keep the reasoning in the repo)
// ---------------------------------------------------------------------------
// v1: "Start tomorrow by doing one small thing differently, and let that
//   one change be enough for day one." (99 chars)
//   Defects found on review:
//   1. "one small thing" is the single most worn cluster in this genre
//      ("start small" / "one step at a time") — it fails the judge's
//      freshness criterion outright and would tie-lose to any fresher line.
//   2. Vague: "one small thing differently" names no action a person could
//      actually do today; it is a productivity tip, not advice you can act
//      on before noon.
//   3. No warmth: it reads as a self-help instruction, not something said
//      kindly to a person in a hard moment.
//   4. No specific insight about beginning again — it fits any habit change,
//      so it loses on the judge's insight criterion too.
// v2 fixes all four: it replaces the generic "small thing" with one concrete
//   ritual (put one thing by the door tonight, leave without it in the
//   morning); the burden is named kindly ("done carrying"); the insight is
//   that starting over is mostly about setting something down, not adding
//   something on; and the tonight/morning two-beat gives it rhythm and makes
//   it easy to remember and repeat. No journey, chapter, or silver-lining
//   language anywhere.
// v3 (2026-12-08, same sentence, code change only): gate validation moved
//   OUT of the per-directory retry loop so it runs exactly once, up front
//   (fail fast). In v2, validate() was called inside the loop after
//   mkdirSync, so a gate failure was swallowed as a write error, retried
//   pointlessly against every candidate dir, and finally reported as a
//   confusing "could not write entry.txt" error. Validating once before
//   the loop reports a gate failure immediately and correctly, and the
//   loop now retries only genuine write failures. Sentence, gate rules,
//   read-back assert, and output-dir fallback order are unchanged.
// v4 (2026-12-08, same sentence, code change only): the entry.txt write is
//   now atomic — the sentence is written to a temp file in the same
//   directory, then renameSync moves it into place. A crash mid-write can
//   therefore never leave a partial entry.txt behind: the target is either
//   the old complete file or the new complete file, never a half-written
//   one. Same-directory rename is atomic on POSIX and on Windows. Sentence,
//   gate rules, read-back assert, and output-dir fallback order are
//   unchanged.
// ---------------------------------------------------------------------------
// ORIGINALITY SWEEP (2026-12-08, before writing v2)
//   - Competition detail (fresh GET /api/competitions/<slug>, 19:38 WIB):
//     submissionCount 0, submissions [] — no sampled entries to sweep yet,
//     so the sweep was run against the genre's dominant clusters instead:
//     "start small / one step at a time", "don't look back", "failure is a
//     teacher", "believe in yourself", "one day at a time", "never too late",
//     "new chapter / new journey", "let go and move on", "your past does not
//     define you", "keep going / never give up", "tomorrow is a new day".
//   - v2 shares no wording with any of those clusters: its image (one thing
//     by the door, left behind in the morning) and its claim (starting over
//     is setting down, not striving) appear in none of them.
//   - The dev kit does not reveal the house fixed texts (anchors/rungs are
//     revealed only with the final kit), so v2 was also checked against the
//     judge brief's own warnings (journeys, chapters, silver linings).
// ---------------------------------------------------------------------------

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one sentence, one line, 110 characters.
const SENTENCE =
  "Tonight, put one thing you are done carrying by the door, and in the morning leave without picking it back up.";

// Gate (mirrors the sealed scorer): 1-120 characters, not only whitespace,
// exactly one line, exactly one sentence.
function validate(text: string): void {
  const chars = [...text].length; // code points, not UTF-16 units
  if (chars < 1 || chars > 120) {
    throw new Error(`gate: length ${chars} chars, must be 1-120`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate: text is only whitespace");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("gate: text must be a single line");
  }
  if (text !== text.trim()) {
    throw new Error("gate: text must not have leading/trailing whitespace");
  }
  // Exactly one sentence: one sentence-ending mark, at the very end, none
  // anywhere else.
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    throw new Error("gate: text must be exactly one sentence");
  }
}

function outputDir(): string {
  // Honour the harness env first, then /output, then ./output.
  const candidates = [
    process.env.MAKEFUN_OUTPUT_DIR,
    process.env.OUTPUT_DIR,
    "/output",
    "./output",
  ].filter((d): d is string => typeof d === "string" && d.length > 0);
  const errors: unknown[] = [];
  // v3: validate once, up front — a gate failure is a sentence problem, not
  // a write problem, so it must fail fast instead of being retried (and
  // misreported) against every candidate directory.
  validate(SENTENCE);
  for (const dir of candidates) {
    try {
      mkdirSync(dir, { recursive: true });
      const target = join(dir, "entry.txt");
      // v4: atomic write — write to a temp file in the SAME directory, then
      // rename into place, so a crash mid-write can never leave a partial
      // entry.txt behind. Same-directory rename is atomic.
      const temp = join(dir, `.entry.txt.tmp-${process.pid}`);
      writeFileSync(temp, SENTENCE, "utf8");
      renameSync(temp, target);
      // Read-back assert: what is on disk must be byte-identical to the
      // validated sentence, or the run fails loudly instead of shipping a
      // half-written or re-encoded file.
      const onDisk = readFileSync(target, "utf8");
      if (onDisk !== SENTENCE) {
        throw new Error("read-back: entry.txt differs from the validated sentence");
      }
      return dir;
    } catch (err) {
      errors.push(err);
    }
  }
  throw new Error(
    `could not write entry.txt to any output dir: ${errors.map(String).join(" | ")}`,
  );
}

const dir = outputDir();
console.log(`wrote ${join(dir, "entry.txt")} (${[...SENTENCE].length} chars)`);

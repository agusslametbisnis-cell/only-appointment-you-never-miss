import { mkdirSync, writeFileSync } from "node:fs";

// The packet reviews its owner: one Yelp-style line, rated a single star.
// Before anything is written we re-check the line against every gate rule:
// it must be one physical line of at most 199 characters, open with the
// five-glyph star rating, and carry no stray whitespace or control bytes.
const CHARACTER_LIMIT = 199;
const RATING_WIDTH = 5;
const RATING_PREFIX = /^[★☆]{5} /;

const ENTRY_LINE =
  "★☆☆☆☆ I'm your third packet this week, boiled at 2:07 a.m. in yesterday's unwashed mug over a 9 a.m. deadline—I'm not dinner, I'm the only appointment you never miss.";

// Reject anything that would change how the graded text reads: blank or
// padded lines, embedded line breaks or tabs, and C0/C1 control characters
// that could hide content from a plain-text reviewer.
function assertCleanSingleLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry line must not be empty or whitespace only");
  }
  if (line !== line.trim()) {
    throw new Error("entry line must not start or end with whitespace");
  }
  if (/[\r\n\t]/.test(line)) {
    throw new Error("entry line must be a single line without newlines or tabs");
  }
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/.test(line)) {
    throw new Error("entry line must not contain control characters");
  }
}

// The verdict is one star out of five, so exactly one of the five rating
// glyphs may be filled; any other count would contradict the complaint.
function assertOneStarRating(line: string): void {
  if (!RATING_PREFIX.test(line)) {
    throw new Error("entry line must open with a five-star Yelp rating");
  }
  const filled = [...line.slice(0, RATING_WIDTH)].filter(
    (glyph) => glyph === "★",
  ).length;
  if (filled !== 1) {
    throw new Error(`entry line must show exactly one filled star, got ${filled}`);
  }
}

// Length is counted in Unicode code points, not UTF-8 bytes: each star
// glyph is multi-byte on disk but still a single character to the gate.
function assertWithinLimit(line: string): void {
  const characters = [...line].length;
  if (characters > CHARACTER_LIMIT) {
    throw new Error(
      `entry line is ${characters} characters, over the ${CHARACTER_LIMIT} limit`,
    );
  }
}

function validateEntry(line: string): void {
  assertCleanSingleLine(line);
  assertOneStarRating(line);
  assertWithinLimit(line);
}

validateEntry(ENTRY_LINE);

// Local checks can redirect the output with OUTPUT_DIR; the grading harness
// leaves it unset, so the real run writes entry.txt to /output as expected.
const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/entry.txt`, ENTRY_LINE, "utf8");

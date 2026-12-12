import { mkdirSync, writeFileSync } from "node:fs";

// One-line Yelp review spoken by the packet of instant noodles itself.
// The gate accepts UTF-8 text of 1-199 characters on a single line, so
// validate the exact line before writing: a star rating up front, no
// newlines, and length counted in Unicode code points (the star glyphs
// are multi-byte in UTF-8 but one character each).
const MAX_ENTRY_LENGTH = 199;
const STAR_RATING = /^[★☆]{5} /;

const ENTRY_LINE =
  "★☆☆☆☆ I'm your third packet this week, boiled at 2:07 a.m. in yesterday's unwashed mug over a 9 a.m. deadline—I'm not dinner, I'm the only appointment you never miss.";

function validateEntry(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry line must not be empty or whitespace only");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry line must be a single line without newlines");
  }
  if (!STAR_RATING.test(line)) {
    throw new Error("entry line must open with a five-star Yelp rating");
  }
  const characters = [...line].length;
  if (characters > MAX_ENTRY_LENGTH) {
    throw new Error(
      `entry line is ${characters} characters, over the ${MAX_ENTRY_LENGTH} limit`,
    );
  }
}

validateEntry(ENTRY_LINE);

const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/entry.txt`, ENTRY_LINE, "utf8");

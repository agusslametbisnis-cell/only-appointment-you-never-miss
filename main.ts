import { mkdirSync, writeFileSync } from "node:fs";

// One-line Yelp review spoken by the packet of instant noodles itself.
// The gate accepts UTF-8 text of 1-199 characters on a single line, so
// validate the exact line before writing: a star rating up front, no
// newlines, and length counted in Unicode code points (the star glyphs
// are multi-byte in UTF-8 but one character each).
const MAX_ENTRY_LENGTH = 199;
const RATING_GLYPHS = 5;
const STAR_RATING = /^[★☆]{5} /;

const ENTRY_LINE =
  "★☆☆☆☆ I'm your third packet this week, boiled at 2:07 a.m. in yesterday's unwashed mug over a 9 a.m. deadline—I'm not dinner, I'm the only appointment you never miss.";

function validateEntry(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry line must not be empty or whitespace only");
  }
  if (/[\r\n\t]/.test(line)) {
    throw new Error("entry line must be a single line without newlines or tabs");
  }
  // Other C0/C1 control characters (bell, escape, NUL, ...) could corrupt
  // the graded text file or hide content from a plain-text review.
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/.test(line)) {
    throw new Error("entry line must not contain control characters");
  }
  // Leading/trailing spaces would waste characters and could make the
  // graded line differ from the reviewed one, so reject them outright.
  if (line !== line.trim()) {
    throw new Error("entry line must not start or end with whitespace");
  }
  if (!STAR_RATING.test(line)) {
    throw new Error("entry line must open with a five-star Yelp rating");
  }
  // The review is a one-star verdict, so exactly one glyph may be filled;
  // a stray extra filled star would contradict the packet's complaint.
  const filledStars = [...line.slice(0, RATING_GLYPHS)].filter(
    (g) => g === "★",
  ).length;
  if (filledStars !== 1) {
    throw new Error(`entry line must show exactly one filled star, got ${filledStars}`);
  }
  const characters = [...line].length;
  if (characters > MAX_ENTRY_LENGTH) {
    throw new Error(
      `entry line is ${characters} characters, over the ${MAX_ENTRY_LENGTH} limit`,
    );
  }
}

validateEntry(ENTRY_LINE);

// OUTPUT_DIR lets local tests write elsewhere; the harness leaves it unset
// so the graded run lands in /output exactly as the gate expects.
const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/entry.txt`, ENTRY_LINE, "utf8");

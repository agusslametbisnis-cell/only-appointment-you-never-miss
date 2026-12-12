# Validation — Instant Noodles Yelp one-liner

`main.ts` validates the entry line before writing `entry.txt`, so a line
that would fail the bounty gate throws instead of being graded.

## Checks

- **One physical line:** the line must not be empty or whitespace-only,
  must not start or end with whitespace, and must contain no newline,
  carriage return, tab, or C0/C1 control characters.
- **Star rating:** the line opens with five rating glyphs (`★`/`☆`)
  followed by a space, and exactly one glyph is filled — a one-star
  Yelp verdict from the noodle packet about its owner's life choices.
- **Length:** at most 199 characters, counted in Unicode code points
  rather than UTF-8 bytes, because each star glyph is multi-byte on
  disk but a single character to the gate.

## Output

After validation passes, the line is written as UTF-8 to
`entry.txt` in `OUTPUT_DIR` when set (local checks), otherwise to
`/output/entry.txt` for the grading harness.

The current entry line is 166 characters, comfortably inside the
199-character limit, and keeps the rating, the 2:07 a.m. boiling, and
the closing payoff on a single line.

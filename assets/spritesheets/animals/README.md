# SPOR critter spritesheet

`critters_4x6_import.png` is the first processed six-animal sheet based on
sheet 5 in `docs/SPRITESHEET_PROMPTS.md`.

- Grid: 4 columns × 6 rows, row-major.
- Logical cell: **32 × 24 game pixels** (doubled December 2026; was 16 × 12).
- PNG: 1024 × 1152 pixels; each logical pixel is an 8 × 8 block.
- Background: flat magenta (`#FF00FF`), intended to become transparent.
- Rows: horse, mule, goat, mongoose, toucan, gull.
- Each row contains four poses.

## Status

**Draft / visual QA required.** The source image was normalized into the exact
grid and logical cell dimensions using nearest-neighbour scaling. This is a
usable import intermediate, not yet integrated into the game runtime. Inspect
the silhouettes at native 16 × 12 size before approving them for production;
small details and some pose distinctions are necessarily limited at this size.

The generated source also drifted from the strict per-animal palettes in the
prompt. The importer will snap colours to the supplied palette and report
out-of-tolerance samples; palette cleanup and visual review are still required.

The original prompt is in `docs/SPRITESHEET_PROMPTS.md`, section 5.
For import, crop a single 128 × 96 row at a time and use
`tools/import_sheet.py --cell 16x12 --grid 4x1` with that animal's palette.

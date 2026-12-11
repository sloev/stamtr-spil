# SPOR outdoor props — sheet 11, and the chapters 16–24 follow-up

`outdoor_6x3_import.png` is sheet 11 in `docs/SPRITESHEET_PROMPTS.md`.
`outdoor2_6x3_import.png` is the follow-up prop sheet for chapters 16–24
built from `docs/SPRITESHEET_PROMPTS_16_24.md` (farm, heath and printing
props the first sheet does not carry).

- Grid: 6 columns × 3 rows, row-major.
- Logical cell: **64 × 64 game pixels** (doubled December 2026; was 32 × 32).
- PNG: 3072 × 1536; each logical pixel is an 8 × 8 block.
- Background: flat magenta (`#FF00FF`).

**December 2026 pass:** both sheets re-exported at double cell resolution
from their sources; import with `--cell 64x64 --grid 6x3`.

`outdoor_6x3_import.png`:

Row 1: Danish flag, Danish flag (second wave), canton flag, canton flag
(second wave), grave cross, granite stone.
Row 2: foundation stone, cannon, sentry box, theodolite, plane table, milestone.
Row 3: lit lantern, unlit lantern, ox-cart, sugar cane, barrel and crate,
newspaper bundle.

`outdoor2_6x3_import.png`:

Row 1: pair of millstones, grain sacks, peat stack, hay rick, water trough,
field boulder.
Row 2: village pump, well with sweep, five-bar gate, post-and-wire fence,
stone gate pillar, hay wagon.
Row 3: hand-barrow with newspapers, hanging shop-sign bracket, birch sapling,
hawthorn bush, rowboat, wooden ladder.

## Status

**Draft / visual QA required.** Not integrated. Flag crosses and the blank
plaque faces survived the palette snap; confirm the two wave frames still
read as a loop at 32 × 32 before using them. On the follow-up sheet the
millstone pair, the gate/fence cells and the hay wagon are the noisiest
after the snap — check them at game size before use.

# SPOR set-piece sheets — chapters 10–15

Processed sheets 6–10 from `docs/SPRITESHEET_PROMPTS.md`. Each PNG is an exact
game grid: flat `#FF00FF` background, nearest-neighbour blocks, colours snapped
to that sheet's palette. Not wired into the runtime. Chapters 08–15 and
`tools/import_sheet.py` are not on this branch; these files are source art for
the room painters.

| Sheet | File | Grid | Cell | Block | PNG |
|---|---|---:|---:|---:|---:|
| 6 St. Croix | `stcroix_2x2_import.png` | 2×2 | 128×96 | 4 | 1024×768 |
| 7 Eldorado | `eldorado_2x2_import.png` | 2×2 | 128×96 | 4 | 1024×768 |
| 8 Copenhagen 1807 | `kobenhavn1807_2x2_import.png` | 2×2 | 128×96 | 4 | 1024×768 |
| 9 Fredrikstad | `fredrikstad_2x2_import.png` | 2×2 | 128×96 | 4 | 1024×768 |
| 10 Kimberley | `kimberley_2x2_import.png` | 2×2 | 128×96 | 4 | 1024×768 |

Cell order is row-major, left to right, top to bottom, matching the prompt.

- St. Croix: station office (door in the centre), sugar-mill tower, palms, field wall.
- Eldorado: plantation office (door nudged onto the centre column), schoolhouse and foundation stone, araucaria, yerba rows.
- Copenhagen 1807: rampart and cannon, citadel gate, burnt townhouses, commission building (door in the centre of cell 4).
- Fredrikstad: bastion, town gate, galeas, quay.
- Kimberley: pit rim, headframe, iron shacks, sorting table.

## Status

**Draft / visual QA required.** Silhouettes read at game size and the palettes
match the prompts, but small shapes (araucaria tiers, furled rigging, haulage
ropes) are simplified by the snap. Re-check door hotspots before a room uses
the centre of cell 1 (St. Croix, Eldorado) or cell 4 (Copenhagen).

Rebuild a sheet with `tools/normalize_sheet.py` if a new source is generated:

```sh
python3 tools/normalize_sheet.py source.png assets/spritesheets/setpieces/stcroix_2x2_import.png \
  --grid 2x2 --cell 128x96 --block 4 \
  --palette "#e8e0cc,#c8bca4,#a84a38,#7a3428,#3e6a5a,#8a7c68,#6e6252,#4e6a3e,#3e5a36,#6a8a54,#b8b0a0,#3a2e22,#1a1410"
```

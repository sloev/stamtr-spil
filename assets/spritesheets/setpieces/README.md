# SPOR set-piece sheets — chapters 10–15, and 16–24

Processed sheets 6–10 from `docs/SPRITESHEET_PROMPTS.md`, plus the second
pack of location sheets for chapters 16–24 built from
`docs/SPRITESHEET_PROMPTS_16_24.md`. Each PNG is an exact
game grid: flat `#FF00FF` background, nearest-neighbour blocks, colours snapped
to that sheet's palette. Not wired into the runtime; these files are source art
for the room painters.

**December 2026 pass:** every sheet was re-exported at **double logical
cell size** (256 × 192 per cell, block 4 → 2048 × 1536). Pack-2 sheets were
re-normalized from their 1152 × 864 sources with a tightened background
keyer that no longer eats pale thatch/wheat/stone (the Helsingør bastion
base, Herlufmagle field and thatch roofs are repaired).

| Sheet | File | Grid | Cell (game px) | Block | PNG |
|---|---|---:|---:|---:|---:|
| 6 St. Croix | `stcroix_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |
| 7 Eldorado | `eldorado_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |
| 8 Copenhagen 1807 | `kobenhavn1807_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |
| 9 Fredrikstad | `fredrikstad_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |
| 10 Kimberley | `kimberley_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |
| 13 Bogtrykkeri (ch16) | `bogtrykkeri_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |
| 14 Fuglslev (ch17) | `fuglslev_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |
| 15 Silkeborg (ch18) | `silkeborg_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |
| 16 Helsingør/Kronborg (ch20) | `helsingor_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |
| 17 Herlufmagle (ch23) | `herlufmagle_2x2_import.png` | 2×2 | 256×192 | 4 | 2048×1536 |

Cell order is row-major, left to right, top to bottom, matching the prompt.

- St. Croix: station office (door in the centre), sugar-mill tower, palms, field wall.
- Eldorado: plantation office (door nudged onto the centre column), schoolhouse and foundation stone, araucaria, yerba rows.
- Copenhagen 1807: rampart and cannon, citadel gate, burnt townhouses, commission building (door in the centre of cell 4).
- Fredrikstad: bastion, town gate, galeas, quay. **Also covers chapter 22 (the 1801 census street)** — no separate Fredrikstad sheet is needed.
- Kimberley: pit rim, headframe, iron shacks, sorting table.
- Bogtrykkeri (ch16): printing-house facade (workshop door in the centre of cell 1), news cart and kiosk, paper bales, town-gable row.
- Fuglslev (ch17): sognefoged farm house (half-door in the centre of cell 1), barn and cart, coastal meadow fence, gate pair with church on the horizon.
- Silkeborg (ch18): water mill with undershot wheel, heath and peat stack, paper-mill hall and chimney, husmandshuse row. This sheet keeps painted scene backgrounds (river, heath plain) — treat cells 1–2 as backdrop tiles, not isolated cut-outs.
- Helsingør (ch20): Kronborg corner tower, rampart with cannon, barracks wing (door in the centre of cell 3), harbour quay.
- Herlufmagle (ch23): manor wing (portico door in the centre of cell 1), gate avenue, grain field and oak, stuehuse row.

Chapters 19, 21 and 24 play in the archive room, which the existing code art
fits (same call as sheets 6–12: no sheet needed). Chapter 22 reuses the
Fredrikstad sheet.

## Status

**Draft / visual QA required.** Silhouettes read at game size and the palettes
match the prompts, but small shapes (araucaria tiers, furled rigging, haulage
ropes) are simplified by the snap. Re-check door hotspots before a room uses
the centre of cell 1 (St. Croix, Eldorado) or cell 4 (Copenhagen).

Rebuild a sheet with `tools/normalize_sheet.py` if a new source is generated
(use `--cell 256x192` for the doubled export):

```sh
python3 tools/normalize_sheet.py source.png assets/spritesheets/setpieces/stcroix_2x2_import.png \
  --grid 2x2 --cell 256x192 --block 4 \
  --palette "#e8e0cc,#c8bca4,#a84a38,#7a3428,#3e6a5a,#8a7c68,#6e6252,#4e6a3e,#3e5a36,#6a8a54,#b8b0a0,#3a2e22,#1a1410"
```

# SPOR NPC prompt sheets — chapters 08–15

First-pass pixel-grid character sheets made from `SPRITESHEET_PROMPTS.md`, sections 1–4.

| Sheet | Historical design | Grid | PNG export |
|---|---|---:|---:|
| officer | Danish-Norwegian engineer officer, c. 1800 | 6 × 3, 12 × 20 px | 576 × 480 |
| tropic | European agronomist / settler, 1915–1950 | 6 × 3, 12 × 20 px | 576 × 480 |
| gentry | Danish manor tenant, 1792 | 6 × 3, 12 × 20 px | 576 × 480 |
| lady | Danish manor woman, 1792 | 6 × 3, 12 × 20 px | 576 × 480 |

The archive `npc_prompt_sheets.zip` contains each PNG and its editable JSON pixel-map source. PNGs are nearest-neighbour 8× exports with flat `#FF00FF` background and no gutters. Frame order: `idle, blink, breathe, w0–w7, talkA, talkB, workA, workB, writeA, writeB, reach`.

Palette follows the supplied prompts: `h` hair, `s` skin, `e` eye/mouth, `c` clothing, `C` clothing shade, `d` far leg, `a` period accent, `b` hat/shoes/dark accessory, `w` white cloth/detail, `.` transparent.

## Integration status

These are first-pass production drafts, not final art approval. The current `main` branch is the seven-chapter baseline and does not contain chapters 08–15 or the `tools/import_sheet.py` importer described in the prompt document. Assets are isolated here and do not alter the current runtime or its existing actor bases.

To regenerate PNGs, extract the archive so the JSON files sit together in a directory, then run:

```sh
python3 tools/render_npc_prompt_sheets.py /path/to/extracted/json-files
```

When chapters 08–15 are brought into this branch, wire the new bases into the actor generator, runtime actor palette/lookup, and chapter validation together. Do not add names to validation without engine support.

# SPOR NPC prompt sheets — chapters 08–15, and chapters 16–24

First-pass pixel-grid character sheets made from `SPRITESHEET_PROMPTS.md`,
sections 1–4, and from `docs/SPRITESHEET_PROMPTS_16_24.md` (the second pack).

| Sheet | Historical design | Grid | PNG export |
|---|---|---:|---:|
| officer | Danish-Norwegian engineer officer, c. 1800 | 6 × 3, 12 × 20 px | 576 × 480 |
| tropic | European agronomist / settler, 1915–1950 | 6 × 3, 12 × 20 px | 576 × 480 |
| gentry | Danish manor tenant, 1792 | 6 × 3, 12 × 20 px | 576 × 480 |
| lady | Danish manor woman, 1792 | 6 × 3, 12 × 20 px | 576 × 480 |
| printer | Typographer in shirtsleeves and waistcoat, 1857–1930 (ch16) | 6 × 3, 12 × 20 px | 576 × 480 |
| foged | Rural parish constable in top hat and long coat, c. 1800–1858 (ch17, cane in work frames) | 6 × 3, 12 × 20 px | 576 × 480 |
| worker | Hedebonde / farm hand in flat cap and neckerchief, 1830–1930 (ch18 and later farm chapters) | 6 × 3, 12 × 20 px | 576 × 480 |
| jurist | Lawyer / county official in tailcoat, tall hat and light trousers, 1833–1864 (ch23) | 6 × 3, 12 × 20 px | 576 × 480 |
| frue | Estate lady in Biedermeier bodice and wide bell skirt, 1840s (ch23) | 6 × 3, 12 × 20 px | 576 × 480 |

The archive `npc_prompt_sheets.zip` contains each PNG and its editable JSON pixel-map source. PNGs are nearest-neighbour 8× exports with flat `#FF00FF` background and no gutters. Frame order: `idle, blink, breathe, w0–w7, talkA, talkB, workA, workB, writeA, writeB, reach`. `npc_contact_sheet.png` is a generated preview of all nine bases.

Palette follows the supplied prompts: `h` hair, `s` skin, `e` eye/mouth, `c` clothing, `C` clothing shade, `d` far leg, `a` period accent, `b` hat/shoes/dark accessory, `w` white cloth/detail, `.` transparent.

**Coverage note:** the five new bases were drawn as hand-authored pixel maps
(JSON), not generated from a painted source, so they are already grid-exact
and palette-exact; no normalize pass is needed. Chapters 19, 20, 22 and 24
need no new bases — their cast (majors, generalmajors, the Fischer women,
servants, the 1840s census household) reads from `officer`, `lady`, `man`,
`woman` and `elder` with per-actor `look` recolours, same as the first pack
assumed for chapters 08–15.

## Integration status

These are first-pass production drafts, not final art approval. The chapter
files on `main` (08–24) currently use the seven-chapter baseline bases
(`woman`, `man`, `elder`) plus the player Johannes; none of the new bases is
wired into the runtime yet. Assets are isolated here and do not alter the
current runtime or its existing actor bases.

To regenerate PNGs from all JSON sources, run:

```sh
python3 tools/render_npc_prompt_sheets.py assets/spritesheets/npc
```

When the period bases are brought into the runtime, wire the new bases into
the actor generator, runtime actor palette/lookup, and chapter validation
together (`ALLOWED_NPC_BASES` in `tools/build_chapters.py`). Do not add names
to validation without engine support.

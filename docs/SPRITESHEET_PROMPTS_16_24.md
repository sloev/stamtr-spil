# SPOR — spritesheets for chapters 16–24

The first prompt pack (`SPRITESHEET_PROMPTS.md`) covers chapters 08–15 only.
Chapters 16–24 play on stand-in art: the typographer's workshop and the
Helsingør and Fredrikstad streets borrow the 1930s REGISTER street, the
Fuglslev and Herlufmagle farms borrow the Nybøl farm, and every person from
1857–1864 wears either the 1790s `gentry`/`lady` shapes or a 1930s cap. This
file lists the sheets that fix that, in the same format as the first pack.
Every sheet below has been generated and normalized into
`assets/spritesheets/` on the `art/prompt-sheets-16-24` branch.

## Coverage decisions

| Chapters | Decision |
|---|---|
| 16 Typografen | NPC base `printer`; set-piece sheet `bogtrykkeri`; workshop interior sheet `workshop_6x3` |
| 17 Sognefogederne | NPC base `foged`; set-piece sheet `fuglslev`; farmhouse interior row of `workshop_6x3` |
| 18 Fra møllen til Silkeborg | NPC base `worker`; set-piece sheet `silkeborg`; farm props on `outdoor2_6x3` |
| 19 Dåben i Fredrikstad | No new bases (`officer`, `lady`, `elder` cover the cast); archive room stays code art; Fredrikstad set-piece from the first pack |
| 20 Kaptajnen ved Kronens Regiment | No new bases (`officer` covers Ove Samuel); set-piece sheet `helsingor` |
| 21 Stamtavlen og brevet | Archive room stays code art — no sheet |
| 22 Husstanden i 1801 | No new bases (generalmajor + Fischer household = `officer`, `lady`, servants); reuses the first pack's Fredrikstad set-piece |
| 23 Kaptajnens søn | NPC bases `jurist` + `frue`; set-piece sheet `herlufmagle` |
| 24 Udnævnt efter døden | No new bases (generalmajor Salomon + Caroline = `officer`, `lady`); archive room stays code art |

Critters stay on the runtime set (`hen`, `cat`, `dog`, `horse`, `cow`,
`sheep`, `goose`); chapters 16–24 use cat, dog, hen and horse, all covered.
Documents, letters and census sheets stay text puzzles — no close-up props.

---

## 1–5 — NPC bases for chapters 16–24

Same grid as the first pack: 6 × 3 cells of 12 × 20 game px, block 8 →
**576 × 480 px**, palette letters `h s e c C d a b w` (see the first pack's
shared art direction). Frame order: `idle, blink, breathe, w0–w7, talkA,
talkB, workA, workB, writeA, writeB, reach`.

These five bases were **drawn directly as pixel maps** (JSON sources in
`assets/spritesheets/npc/`), not generated from a painted source, so each is
already grid-exact and palette-exact.

| # | Base | Design | Used by |
|---|---|---|---|
| 1 | `printer` | Typographer: bare-headed, white shirt, dark waistcoat, sleeves rolled to the elbow. Reading/writing poses double as composing and proofing | ch16 Jørgen Anton Jørgensen; also fits the Sorø print-shop apprentice |
| 2 | `foged` | Parish constable (sognefoged): silk top hat, long double-breasted coat with white stock, light trousers, carries a cane in the work frames | ch17 Rasmus Jensen Rousing and the Fuglslev fogeder |
| 3 | `worker` | Hedebonde / farm hand: flat cap, neckerchief, waistcoat over shirt, dark trousers and boots. One base spans 1830–1930 because the game recolours it per actor | ch18 heath farmers, hired hands; later farm chapters |
| 4 | `jurist` | Lawyer / county official: tall hat, dark tailcoat with tails, high collar and cravat, watch chain (`a`), light trousers | ch23 Ove Frederik Christopher Gedde (tiendekommissær, 1833–1864) |
| 5 | `frue` | Estate lady of the Biedermeier years: braided crown hair, tight pointed bodice with white inset, very wide bell skirt that sways 1 px in the walk frames, shoes under the hem | ch23 Charlotte Frederikke Christine Møller (1815–1893) |

Import: none needed — `python3 tools/render_npc_prompt_sheets.py
assets/spritesheets/npc` re-renders the PNGs from the JSON sources at 8×.
Wire-in (when the runtime is ready): add the names to `bases` in
`docs/sprites.js` and `ALLOWED_NPC_BASES` in `tools/build_chapters.py` in the
same change.

---

## 13 — Set-pieces: the provincial printing house

Used by: ch16. Slagelse / Copenhagen printing house, 1857-1914. 2×2 cells of 128×96 game px, block 4 → **1024×768 px**.

```
Cell 1: a provincial printer's workshop building: a two-storey plaster townhouse, pale yellow below and white above, about 110 px wide, with a shop-front at street level with two tall windows, a panelled workshop door exactly in the horizontal centre, a hanging wrought-iron sign bracket over the door with a small blank rectangular sign, and a grey tile roof with two dormers.
Cell 2: a wooden newspaper hand-cart stacked with folded broadsheet bundles, a folding wooden kiosk beside it with a slanted counter, and a tall black-and-white striped barber-style pole as a printer's shop sign post.
Cell 3: three wooden paper bales bound with cord stacked in a pyramid, a low crate of metal letter-sorting trays, and a bundle of long paper rolls leaning at the side.
Cell 4: a row of three narrow Danish town gables, two storeys, ochre and pale grey plaster, small shop windows with thin frames, a cobblestone strip along the bottom.

Use ONLY these colours: #e8e0cc white plaster  #c8bca4 plaster shade  #d8c878 pale yellow  #b0a068 yellow shade  #a84a38 red brick  #7a3428 brick shade  #3a3440 roof slate  #2a2630 iron and soot  #8a5e3a wood  #5e3e24 wood shade  #e8dcc0 paper  #c8c0a8 paper shade  #6a7a5a distant greenery  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, soft northern daylight from the upper left, muted and dusty. No people, no text, no letters on signs.
```

Normalize:

```sh
python3 tools/normalize_sheet.py source.png assets/spritesheets/setpieces/bogtrykkeri_2x2_import.png \
  --grid 2x2 --cell 128x96 --block 4 \
  --palette "#e8e0cc,#c8bca4,#d8c878,#b0a068,#a84a38,#7a3428,#3a3440,#2a2630,#8a5e3a,#5e3e24,#e8dcc0,#c8c0a8,#6a7a5a,#1a1410"
```

---

## 14 — Set-pieces: Fuglslev sognefogedgaard

Used by: ch17. Fuglslev sognefogedgaard, Djursland, c. 1755-1922. 2×2 cells of 128×96 game px, block 4 → **1024×768 px**.

```
Cell 1: the parish constable's farmhouse: a long one-storey yellow-brick house about 115 px wide with a big hatched straw roof with rounded rounded eaves, two sashed windows with white frames, a white half-door with a small fanlight exactly in the horizontal centre, a low boundary stone by the door.
Cell 2: a hatched straw barn on a low stone plinth with a hay wagon leaning against it and a wooden wheelbarrow in front.
Cell 3: a Jutland coastal grazing meadow: a low wooden post-and-wire fence crossing the whole cell, tufts of dune grass, a scatter of round field boulders, one gnarled wind-bent hawthorn.
Cell 4: a stone cairn-style gatepost pair with a five-bar wooden field gate between them and a sandy farm track, with the low silhouette of a village church tower on the far horizon.

Use ONLY these colours: #d8c878 yellow brick  #b0a068 brick shade  #e8e0cc whitewash  #c8bca4 whitewash shade  #c8a85a straw thatch  #9a8a4a thatch shade  #6a7a5a grass  #4e5e44 grass shade  #8a8478 boulder grey  #6a6458 grey shade  #8a5e3a wood  #5e3e24 wood shade  #3a6a8a sea haze  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, cool and windy Baltic light from the upper left, muted, slightly humid. No people, no text, no flags.
```

Normalize:

```sh
python3 tools/normalize_sheet.py source.png assets/spritesheets/setpieces/fuglslev_2x2_import.png \
  --grid 2x2 --cell 128x96 --block 4 \
  --palette "#d8c878,#b0a068,#e8e0cc,#c8bca4,#c8a85a,#9a8a4a,#6a7a5a,#4e5e44,#8a8478,#6a6458,#8a5e3a,#5e3e24,#3a6a8a,#1a1410"
```

---

## 15 — Set-pieces: heath, water mill and Silkeborg paper mill

Used by: ch18. heath, water mill and Silkeborg paper mill, 1834-1931. 2×2 cells of 128×96 game px, block 4 → **1024×768 px**.

```
Cell 1: a water mill on a river: a two-storey timber mill house of dark vertical boards with a small hipped tile roof, a low brick base, and a big undershot water wheel half-sunk in green river water at the right, about 110 px wide, water flowing at the bottom row.
Cell 2: open heath plain: low rounded heather mounds in dull purple-brown, a peat-drying stack of dark cut peat blocks, a faint birch sapling, wide flat sky empty.
Cell 3: Silkeborg paper mill: a long red-brick factory hall three storeys tall with tall round-arched windows, a rectangular saw-tooth roof line, and one tall square brick chimney at the right with faint smoke, about 120 px wide, 85 px tall.
Cell 4: a row of two small whitewashed cottages (husmandshuse) with hatched straw roofs and tiny kitchen gardens with bean poles, a dirt lane between them.

Use ONLY these colours: #a84a38 red brick  #7a3428 brick shade  #8a5e3a timber  #5e3e24 timber shade  #e8e0cc whitewash  #c8bca4 whitewash shade  #c8a85a straw thatch  #9a8a4a thatch shade  #3a6a8a river water  #4a7a98 water light  #7a6a5a heather  #5a4e42 heather shade  #6a7a5a grass  #4e5e44 grass shade  #2a2630 iron  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, mixed overcast Jutland daylight from the upper left, muted industrial haze near the factory. No people, no text.
```

Normalize:

```sh
python3 tools/normalize_sheet.py source.png assets/spritesheets/setpieces/silkeborg_2x2_import.png \
  --grid 2x2 --cell 128x96 --block 4 \
  --palette "#a84a38,#7a3428,#8a5e3a,#5e3e24,#e8e0cc,#c8bca4,#c8a85a,#9a8a4a,#3a6a8a,#4a7a98,#7a6a5a,#5a4e42,#6a7a5a,#4e5e44,#2a2630,#1a1410"
```

---

## 16 — Set-pieces: Helsingør and Kronborg

Used by: ch20. Helsingor and Kronborg, 1778-1843. 2×2 cells of 128×96 game px, block 4 → **1024×768 px**.

```
Cell 1: a corner tower of a Renaissance royal castle: a tall sandstone-grey castle tower about 55 px wide and 90 px tall with a green copper spire with a small black weather vane, rows of small windows, a sloped corner bastion base.
Cell 2: a low sea-facing rampart: a grassy earthen bank with a stone quay wall at the bottom, one black iron cannon on a wooden carriage pointing right, and a low wooden gun-platform.
Cell 3: a long single-storey yellow-painted barracks wing about 115 px wide with a shallow hipped dark roof, a colonnade of small white-framed windows and one plain door exactly in the horizontal centre.
Cell 4: the harbour quay: grey stone quay edge with three mooring posts, a coil of rope, stacked naval crates and a wooden bollard, calm dark water along the bottom row.

Use ONLY these colours: #d8d0c0 sandstone  #b0a07c sandstone shade  #6a7a5a grass  #4e5e44 grass shade  #8a8478 quay grey  #6a6458 grey shade  #3a6a8a water  #4a7a98 water light  #d8c878 yellow barracks paint  #b0a068 yellow shade  #2a2630 iron  #5e4a34 timber  #3e3024 timber shade  #4e6a5e copper spire  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, clear cold Sound light from the upper left, muted with a faint sea haze. No people, no text, no flags.
```

Normalize:

```sh
python3 tools/normalize_sheet.py source.png assets/spritesheets/setpieces/helsingor_2x2_import.png \
  --grid 2x2 --cell 128x96 --block 4 \
  --palette "#d8d0c0,#b0a07c,#6a7a5a,#4e5e44,#8a8478,#6a6458,#3a6a8a,#4a7a98,#d8c878,#b0a068,#2a2630,#5e4a34,#3e3024,#4e6a5e,#1a1410"
```

---

## 17 — Set-pieces: Viborggaard manor, Herlufmagle

Used by: ch23. Viborggaard manor, Herlufmagle, Zealand, 1808-1864. 2×2 cells of 128×96 game px, block 4 → **1024×768 px**.

```
Cell 1: the manor main house: a long one-storey whitewashed manor wing about 115 px wide with a steep hipped red tile roof, three white-framed windows, a panelled front door with a small portico of two thin columns exactly in the horizontal centre, and a low brick plinth.
Cell 2: an estate gate avenue: two square stone gate pillars with round sandstone ball caps, a tall iron gate swung open between them, and an avenue of two young lime trees behind.
Cell 3: open Zealand farmland seen side-on: a ripe grain field with faint row lines, a wooden field boundary fence along the bottom, one broadleaf oak with a round crown.
Cell 4: two tenant cot houses (stuehuse) of whitewash and half-timber with low straw roofs, a shared water pump and a puddled yard strip along the bottom row.

Use ONLY these colours: #e8e0cc whitewash  #c8bca4 whitewash shade  #a84a38 red tile  #7a3428 tile shade  #6a7a5a grass  #4e5e44 grass shade  #c8b060 ripe grain  #a09050 grain shade  #8a5e3a half-timber  #5e3e24 timber shade  #d8d0c0 sandstone  #b0a07c sandstone shade  #4e6a3e oak green  #3e5a36 oak shade  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, warm late-summer Zealand light from the upper left, muted and calm. No people, no text, no flags.
```

Normalize:

```sh
python3 tools/normalize_sheet.py source.png assets/spritesheets/setpieces/herlufmagle_2x2_import.png \
  --grid 2x2 --cell 128x96 --block 4 \
  --palette "#e8e0cc,#c8bca4,#a84a38,#7a3428,#6a7a5a,#4e5e44,#c8b060,#a09050,#8a5e3a,#5e3e24,#d8d0c0,#b0a07c,#4e6a3e,#3e5a36,#1a1410"
```

---


## 18 — Outdoor props, chapters 16–24 (follow-up)

Used by: ch16 (news cart, shop sign), ch17 (gates, fence, boulders), ch18
(millstones, sacks, peat, hay), ch22–23 (pump, well, farmyard). Cells
32 × 32 game px, 6 columns × 3 rows, block 8 → **1536 × 768 px**. Same cell
grammar as sheet 11 of the first pack.

```
Pixel-art prop spritesheet, side view, flat orthographic, for a historical
adventure game set in rural Denmark 1750-1930. Exact grid: 6 columns x 3 rows
of cells, each 32 game px wide x 32 game px tall, no gaps, no borders, no
labels. Every game pixel is a solid 8x8 block of one colour. Background flat
magenta #FF00FF. Each prop stands on the bottom pixel row, centred.

Row 1: 1 a pair of grey millstones, one upright leaning on the other | 2 two
bulging grain sacks stacked side by side | 3 a low stack of dark cut peat
blocks | 4 a round hay rick on low stilts | 5 a wooden water trough on legs
| 6 a single round field boulder
Row 2: 7 a cast-iron village hand pump on a brick base | 8 a well with a
wooden sweep and bucket | 9 a five-bar wooden field gate | 10 a section of
post-and-wire fence with two posts | 11 a square stone gate pillar with a
round ball cap | 12 a wooden hay wagon with spoked wheels
Row 3: 13 a wooden hand-barrow carrying a pile of folded newspapers | 14 a
hanging wrought-iron shop sign bracket with a blank rectangular sign | 15 a
small birch sapling | 16 a gnarled low hawthorn bush | 17 a small rowboat on
short legs | 18 a plain wooden ladder leaning slightly

Use ONLY these colours: #e8e2d0 white  #c8c0a8 white shade  #8a8478 grey
stone  #6a6458 grey shade  #8a5e3a wood  #5e3e24 wood shade  #c8a85a straw
#9a8a4a straw shade  #6a7a5a green  #4e5e44 green shade  #b0905a sack brown
#7a6a5a peat  #5a4e42 peat shade  #2a2630 iron  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, light from upper
left, muted. No text.
```

---

## 19 — Workshop and farmhouse interior pieces (follow-up)

Used by: ch16 `vaerkstedet` (print workshop), ch19–21 and ch24 archive-side
offices, ch23 manor office, ch17–18 farmhouses. Cells 48 × 48 game px,
6 columns × 3 rows, block 4 → **1152 × 576 px**. Same grammar as sheet 12 of
the first pack; walls, floors and windows stay code art.

```
Pixel-art interior furniture spritesheet, side view, flat orthographic, for
a historical adventure game. EXACTLY 6 columns x 3 rows of equal square
cells; one furniture piece per cell, all pieces the same scale. No text of
any kind. Every game pixel is a solid 8x8 block. Background flat magenta
#FF00FF. Each piece stands on the bottom of its cell.

Row 1, printing workshop: 1 a cast-iron hand printing press with a heavy
screw and a wooden frame | 2 a slanted composing stone with two wooden type
cases side by side | 3 a tall wooden drying rack with cloth sheets hanging
from lines | 4 a wooden paper cabinet with many shallow flat drawers | 5 a
low ink table with an ink ball and a leather pad | 6 a large framed print
leaning against the wall
Row 2, office and parish rooms: 7 a tall dark-wood bureau with a slanted
writing lid and drawers below | 8 a big bound ledger lying open on a wooden
reading stand | 9 a wall map on rollers showing a blank grid of fields | 10
a bookshelf with two shelves of bound volumes | 11 a brass candlestick with
one lit candle on a small round stand | 12 a simple wooden chair with a
woven seat
Row 3, farmhouse interior: 13 a built-in box bed with a curtain half drawn
| 14 a whitewashed brick hearth with a black kettle over the fire | 15 a
wooden spinning wheel | 16 a heavy wooden chest with iron fittings | 17 a
wooden wash tub with a washboard leaning in it | 18 a rocking chair with
curved rockers

Use ONLY: #e8e2d0 white  #c8c0a8 white shade  #e8dcc0 paper  #c8bca4 paper
shade  #5e3e24 dark wood  #8a5e3a wood  #6e747a iron  #2a2630 iron dark
#c9a227 brass  #f2d060 flame  #6a7a8a blue tile pattern  #3e6a4a dark green
cloth  #a85040 accent red  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, warm indoor light
from the upper left, muted.
```

---

## Status of this pack

- NPC bases `printer foged worker jurist frue`: **grid-exact, palette-exact**
  (hand pixel maps). Visual QA: confirm silhouettes read at 12 × 20 on phone
  before wiring into the runtime.
- Set-pieces, props and interiors: **Draft / visual QA required**, same
  status as the first pack. Silhouettes read at game size; small details are
  simplified by the palette snap. See each folder's README for the
  per-sheet QA notes.
- Nothing in this pack alters the runtime, `docs/content.js`, chapter
  validation or the service worker. Wiring is a later, separate change.

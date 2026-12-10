# SPOR — spritesheets for chapters 08–15

Chapters 08–15 play today on stand-in art: St. Croix and Fredrikstad borrow the
Danish fishing coast, Eldorado and Vosnæsgaard borrow the Nybøl farm, Kimberley
and 1807 Copenhagen borrow the snowy 1930s street (with its REGISTER sign), and
every interior is the 1932 office with an iron stove and a "JANUAR" calendar.
Every person from 1740–1950 wears a 1930s farmhand's cap. This file lists the
sheets that fix that, one ready-to-paste image prompt per sheet.

## How the sheets drop in

SPOR has no bitmap sprites at runtime. Every sprite is a **pixel map**: an
array of strings, one character per game pixel, each character a palette
letter (`.` = transparent). `tools/import_sheet.py` converts a generated PNG
into those maps:

```
python3 tools/import_sheet.py sheet.png --cell 12x20 --grid 6x3 --palette npc \
    --names idle,blink,breathe,w0,w1,w2,w3,w4,w5,w6,w7,talkA,talkB,workA,workB,writeA,writeB,reach \
    --preview /tmp/check.png
```

It samples the centre of each block, so a sheet drawn a few px too big, or
slightly blurred, still imports exactly (tested round-trip on the existing
`man` sheet). Pixels far from the palette are counted and reported. That is
why every prompt below fixes:

- **Block size**: one game pixel = an S×S block of identical screen pixels.
- **Grid**: exact cell size in game pixels, columns × rows, no gutters, no labels.
- **Background**: flat magenta `#FF00FF` (becomes transparent).
- **Palette**: the only colours allowed, with the letter each becomes.

After import: NPC bases go in `docs/sprites.js` (bases + `ACTOR_*`) and the
name in `ALLOWED_NPC_BASES` in `tools/build_chapters.py`; critters go in `CRIT`
in `docs/rooms.js` + `ALLOWED_CRITTERS` + a line in `critterFrame()` in
`docs/engine.js`; set-pieces, props and interior pieces are drawn with the
existing `pix()` helper from a new room painter, prop or interior.

**Code art or sheet?** Each prompt says which. Rooms, sky, ground and plain
houses are painted in code (and the house kit on branch
`claude/project-thread-yhqt5t` already does hipped tile roofs, half-timbering
and cutaways), so a sheet only pays off for silhouettes the code can't make
cheaply: people in period dress, animals, and odd landmark shapes.

## Shared art direction (already inside every prompt)

Side-view 2D pixel art, camera at eye level, flat orthographic, no
perspective, no isometric. Hard pixel edges, no anti-aliasing, no gradients,
no dithering noise, no outlines thicker than one game pixel, no text. Light
from the upper left, one shade step darker on the right/bottom. Muted,
restrained, slightly desaturated historical palette. Characters are tiny (12
px wide, 20 px tall) and read by silhouette, like late-80s adventure games.

---

## Priority

| # | Sheet | Chapters | Needed? |
|---|---|---|---|
| 1 | NPC base `officer` | 13, 15 (+ 09/14 if Berit shows portraits) | **Sheet** — 4 NPCs wear a 1930s cap |
| 2 | NPC base `tropic` | 10, 11 | **Sheet** — 4 NPCs |
| 3 | NPC base `gentry` (1790s man) | 08 | **Sheet** |
| 4 | NPC base `lady` (1790s woman) | 08 | **Sheet** |
| 5 | Critters: full horse, mule, goat, mongoose, toucan, gull | 10, 11, 12, 13, 15 | **Sheet** — the street horse is a stall head (removed from ch13 for now) |
| 6 | Set-pieces St. Croix | 10 | **Sheet** (palms, sugar-mill tower) |
| 7 | Set-pieces Eldorado, Misiones | 11 | **Sheet** (araucaria, stilt house, mate rows) |
| 8 | Set-pieces Copenhagen 1807 | 13 | **Sheet** (rampart, Kastellet gate, burnt gables) |
| 9 | Set-pieces Fredrikstad | 15 | **Sheet** (bastion, gate, ship); drawing house = code art |
| 10 | Set-pieces Kimberley (schematic) | 12 | **Sheet** (headframe, mine rim, tin shacks) |
| 11 | Outdoor props 1740–1950 | 10–15 | **Sheet** |
| 12 | Period interior pieces | 08, 10, 11, 13, 15 | **Sheet** |
| — | Vosnæsgaard manor (ch08) | 08 | **Code art**: house kit, hipped red tile roof, whitewashed, 3 wings — no sheet |
| — | Archive (ch09, ch14) | 09, 14 | Existing archive fits — no sheet |

---

## 1 — NPC base `officer` (Danish-Norwegian army officer, 1740–1817)

Used by: Generalmajor Hans Christopher Gedde (ch13, ch15), Generalmajor
Bielefeldt (ch13), Frederik Christopher Gedde (ch15). Sheet: 72×60 game px,
block 8 → **576×480 px**.

```
Pixel-art character spritesheet, side view facing RIGHT, for a historical
Danish adventure game. Exact grid: 6 columns x 3 rows of cells, each cell 12
game pixels wide x 20 game pixels tall, no gaps, no borders, no labels.
Draw every game pixel as a solid 8x8 block of one colour: the whole image is
576x480 px. Background: flat magenta #FF00FF everywhere outside the figure.
Feet stand on the bottom pixel row of each cell; head top near row 1.

Character: a Danish-Norwegian engineer officer around 1800. Black bicorne hat
worn sideways (points front and back), powdered grey hair with a short queue,
dark blue-grey long coat with tails reaching the knee, red collar and cuffs,
white cross-belt and white breeches, tall black boots, straight military
posture. Same figure in every cell, only the pose changes.

Use ONLY these colours (flat, no shading other than these):
#3a2c20 hair  #e0b090 skin  #1a1410 eye/mouth  #4a5a44 coat
#36432f coat shade and near arm  #2a3426 far leg  #a85040 collar/cuffs
#2a2018 hat and boots  #e8e8f0 cross-belt, breeches, cravat
(These are key colours; the game recolours them per character.)

Cells, left to right, top to bottom:
row 1: 1 idle standing | 2 same with eyes closed (blink) | 3 idle, chest 1px
higher (breathe) | 4 walk: contact, near leg forward | 5 walk: down, body 1px
lower | 6 walk: passing, legs together
row 2: 7 walk: up | 8 walk: contact, far leg forward | 9 walk: down, body 1px
lower | 10 walk: passing | 11 walk: up | 12 talking, mouth open
row 3: 13 talking, near hand raised in a gesture | 14 working, arms down
(pointing a cane at the ground) | 15 working, arms up | 16 writing, near hand
at desk height | 17 writing, hand moved 1px | 18 reaching forward, arm out
straight

Style: hard pixel edges, no anti-aliasing, no gradients, no outline thicker
than one game pixel, light from upper left, muted historical look, readable as
a silhouette at 12x20. No text, no shadows on the ground.
```

Import: `--cell 12x20 --grid 6x3 --palette npc`. In the chapter `look`,
`accent` sets the collar (already `#b8342c` for both generals), `boot` the hat
and boots.

## 2 — NPC base `tropic` (agronomist / settler in the tropics, 1915–1950)

Used by: Eduard Gedde (ch10, ch11), C. E. Wilson (ch10), Ejler Gedde (ch11).
**576×480 px**, same grid as #1.

```
Pixel-art character spritesheet, side view facing RIGHT, for a historical
Danish adventure game. Exact grid: 6 columns x 3 rows of cells, each cell 12
game pixels wide x 20 game pixels tall, no gaps, no borders, no labels.
Draw every game pixel as a solid 8x8 block of one colour: the whole image is
576x480 px. Background: flat magenta #FF00FF. Feet on the bottom pixel row.

Character: a European agronomist on a Caribbean experiment station or a
settler on a plantation in northern Argentina, 1915-1950. Light linen jacket
and trousers, white shirt open at the collar, wide-brimmed light hat (panama
or soft planter's hat) shading the face, brown lace-up field boots, sleeves
slightly rolled. Lean, practical, a little sun-worn. Same figure in every
cell, only the pose changes.

Use ONLY these colours:
#3a2c20 hair  #e0b090 skin  #1a1410 eye/mouth  #4a5a44 jacket and trousers
#36432f jacket shade and near arm  #2a3426 far leg  #a85040 hat
#2a2018 boots  #e8e8f0 shirt
(Key colours; the game recolours them per character.)

Cells, left to right, top to bottom:
row 1: 1 idle | 2 blink | 3 breathe (chest 1px up) | 4 walk contact, near
leg forward | 5 walk down (body 1px lower) | 6 walk passing
row 2: 7 walk up | 8 walk contact, far leg forward | 9 walk down | 10 walk
passing | 11 walk up | 12 talking, mouth open
row 3: 13 talking, hand raised | 14 working, arms down (hoe at the ground)
| 15 working, arms up (hoe raised) | 16 writing in a notebook at chest
height | 17 writing, hand moved 1px | 18 reaching forward

Style: hard pixel edges, no anti-aliasing, no gradients, light from upper
left, muted historical look, readable as a silhouette at 12x20. No text.
```

Import: `--cell 12x20 --grid 6x3 --palette npc`. Set `accent` to a straw or
khaki colour in each `look` (ch10/11 already use `#c9b98a`, which fits).

## 3 — NPC base `gentry` (Danish tenant farmer / gentleman, 1790s)

Used by: Claus Gaardsted (ch08). **576×480 px**, same grid.

```
Pixel-art character spritesheet, side view facing RIGHT, for a historical
Danish adventure game. Exact grid: 6 columns x 3 rows, cells 12 game px wide
x 20 game px tall, no gaps, no borders, no labels. Every game pixel is a solid
8x8 block: image 576x480 px. Background flat magenta #FF00FF. Feet on the
bottom pixel row.

Character: a Danish manor tenant ("forpagter") in 1792, about 40-50 years
old. Black tricorne hat, grey hair tied back, long dark frock coat open over a
coloured waistcoat, white neck stock, knee breeches, white stockings, black
buckled shoes, a walking stick in idle poses. Respectable but country, not
courtly. Same figure in every cell, only the pose changes.

Use ONLY: #3a2c20 hair  #e0b090 skin  #1a1410 eye/mouth  #4a5a44 coat
#36432f coat shade/near arm  #2a3426 far leg  #a85040 waistcoat
#2a2018 hat and shoes  #e8e8f0 stock and stockings

Cells: row 1: idle | blink | breathe | walk contact (near leg fwd) | walk
down (1px lower) | walk passing. Row 2: walk up | walk contact (far leg fwd)
| walk down | walk passing | walk up | talking, mouth open. Row 3: talking,
hand raised | working, arms down (pointing stick at a field) | working, arms
up | writing at desk height | writing, hand moved 1px | reaching forward.

Style: hard pixel edges, no anti-aliasing, no gradients, light upper left,
muted palette, readable silhouette at 12x20. No text.
```

## 4 — NPC base `lady` (Danish farm/manor woman, 1790s)

Used by: Kirsten Marie Jørgensdatter (ch08). **576×480 px**, same grid.

```
Pixel-art character spritesheet, side view facing RIGHT, for a historical
Danish adventure game. Exact grid: 6 columns x 3 rows, cells 12 game px wide
x 20 game px tall, no gaps, no borders, no labels. Every game pixel is a solid
8x8 block: image 576x480 px. Background flat magenta #FF00FF. Feet on the
bottom pixel row (only shoe tips show under the skirt).

Character: the wife of a Danish manor tenant in 1792. White linen cap with a
frill, dark hair under it, a light kerchief (fichu) crossed over the chest, a
fitted bodice and a long full skirt to the ankles, a plain apron. Calm and
capable. Same figure in every cell, only the pose changes; the skirt sways
1px in the walk frames.

Use ONLY: #3a2c20 hair  #e0b090 skin  #1a1410 eye/mouth  #4a5a44 gown
#36432f gown shade/near arm  #2a3426 skirt back fold  #a85040 fichu
#2a2018 shoes  #e8e8f0 cap and apron

Cells: row 1: idle | blink | breathe | walk 1-3 (contact, down 1px lower,
passing). Row 2: walk 4-8 (up, contact other foot, down, passing, up) |
talking, mouth open. Row 3: talking, hand raised | working arms down
(holding a basket low) | working arms up (hanging linen) | writing at table
height | writing, hand moved 1px | reaching forward.

Style: hard pixel edges, no anti-aliasing, no gradients, light upper left,
muted palette, readable silhouette at 12x20. No text.
```

## 5 — Critters: horse, mule, goat, mongoose, toucan, gull

Used by: horse ch13 (Copenhagen street; the current `horse` is only a head
over a stall door, so it was taken out of ch13), mule ch11/ch12, goat
ch10/ch12, mongoose ch10 (St. Croix), toucan ch11 (Misiones), gull ch13/ch15.
Uniform cells 16×12 game px, 4 columns × 6 rows, block 8 → **512×576 px**.

```
Pixel-art animal spritesheet, side view facing RIGHT, for a historical
adventure game. Exact grid: 4 columns x 6 rows of cells, each cell 16 game
pixels wide x 12 game pixels tall, no gaps, no borders, no labels. Every game
pixel is a solid 8x8 block of one colour: image 512x576 px. Background flat
magenta #FF00FF. Each animal is centred horizontally in its cell and stands on
the bottom pixel row. Animals are tiny and chunky, readable by silhouette.

Row 1, draft horse, bay brown with dark mane, fills the whole 16x12 cell:
idle | walk (legs mid-stride) | graze (head down to the ground) | tail swish
Row 2, mule, grey-brown, long ears, about 14x11: idle | walk | graze | ears
back
Row 3, goat, white and tan with short horns, about 10x8: idle | walk | graze
| looking back
Row 4, small mongoose, grey-brown, long low body and long tail, about 11x5:
idle low | running (body stretched) | standing up on hind legs | sniffing
Row 5, toco toucan, black with white throat and a big orange bill, perched
on the ground, about 8x8: idle | hop (1px up) | peck | head turned
Row 6, herring gull, white with grey wings, about 8x6: idle | walk | wings
up (taking off) | wings down

Use ONLY these colours:
#7a4a30 horse coat  #4e2e1e horse shade/mane  #8a7e70 mule
#6a5e52 mule shade  #e8e2d0 white (goat, gull, toucan throat)
#c8c0a8 white shade  #b08a5a goat tan  #6e6252 mongoose
#4e463c mongoose shade  #1e1a1c black (toucan, eyes, hooves)
#e8902a orange bill  #9aa4ac gull grey  #d8c040 yellow (gull bill, toucan eye)

Style: hard pixel edges, no anti-aliasing, no gradients, light from upper
left, muted natural colours. No text, no ground shadow.
```

Import one row at a time with that row's colours, e.g. the horse:
`--cell 16x12 --grid 4x1` on a crop of row 1, `--palette "h=#7a4a30,H=#4e2e1e,k=#1e1a1c"
--names idle,walk,graze,swish`. Then trim empty columns and add a behaviour
line in `critterFrame()` (horse/mule/goat can reuse the cow's graze logic,
mongoose the cat's, toucan/gull the hen's).

## 6 — Set-pieces: St. Croix, Slob Experimental Station (1915–1922)

Used by: ch10 outdoor room (`stcroix`) and the station door. Grid 2×2 cells of
128×96 game px, block 4 → **1024×768 px**. The station's door must be in the
centre of cell 1 (the engine puts a door hotspot there).

```
Pixel-art background set-piece sheet, side view, flat orthographic, for a
historical adventure game set on St. Croix, Danish West Indies / US Virgin
Islands, 1918. Exact grid: 2 columns x 2 rows of cells, each 128 game px wide
x 96 game px tall, no gaps, no labels. Every game pixel is a solid 4x4 block:
image 1024x768 px. Background flat magenta #FF00FF. Each object stands on the
bottom pixel row of its cell, centred.

Cell 1: the agricultural experiment station office: a one-storey whitewashed
masonry building, about 110 px wide and 50 px high plus a low red-painted hip
roof, a shaded front veranda on thin wooden posts along the whole front,
green louvred shutters on four tall windows, one panelled door exactly in the
horizontal centre, two stone steps.
Cell 2: a ruined conical stone sugar-mill tower from the old Danish
plantations, about 44 px wide at the base, 80 px tall, rough grey-brown
rubble stone, an arched opening at the bottom, no sails, a few plants growing
from the top.
Cell 3: two royal palms (tall smooth pale-grey trunks, a green crown, about
90 px tall) and one shorter coconut palm leaning slightly right.
Cell 4: a low dry-stone field wall 120 px long with a wooden field gate in
the middle and tufts of guinea grass, plus a sugar-cane clump at each end.

Use ONLY: #e8e0cc whitewash  #c8bca4 whitewash shade  #a84a38 red roof
#7a3428 roof shade  #3e6a5a shutters  #8a7c68 stone  #6e6252 stone shade
#4e6a3e green  #3e5a36 green shade  #6a8a54 green light  #b8b0a0 palm trunk
#3a2e22 door/dark wood  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, bright Caribbean
midday light from the upper left with short shadows, muted not saturated.
No people, no text.
```

## 7 — Set-pieces: Eldorado, Misiones, Argentina (1923–1954)

Used by: ch11 outdoor room (`eldorado`). 2×2 cells of 128×96, block 4 →
**1024×768 px**. Door of the plantation office centred in cell 1.

```
Pixel-art background set-piece sheet, side view, flat orthographic, for a
historical adventure game set in the Danish/German settler colony of
Eldorado, Misiones, northern Argentina, around 1930. Exact grid: 2 columns x
2 rows of cells, each 128 game px wide x 96 game px tall, no gaps, no
labels. Every game pixel is a solid 4x4 block: image 1024x768 px. Background
flat magenta #FF00FF. Each object stands on the bottom pixel row, centred.

Cell 1: a settler's plantation office: a timber house of wide vertical
boards on low brick piers, about 100 px wide, a corrugated iron roof painted
dull red, a veranda along the front with a rail, two shuttered windows, one
door exactly in the horizontal centre with three wooden steps.
Cell 2: a small white single-room schoolhouse with a gable front and a short
bell-cote, and in front of it, at the right, a squat stone block (a
foundation stone) with a blank plaque.
Cell 3: an araucaria (Parana pine) about 90 px tall with its flat candelabra
crown, and dense subtropical jungle shrubs and a tree fern at its feet.
Cell 4: three rows of low yerba mate bushes seen from the side across the
cell, on bright red earth, with a red-earth track along the bottom.

Use ONLY: #e8e0cc white paint  #c8bca4 white shade  #8a5e3a timber
#5e3e24 timber shade  #a84a38 red iron roof  #7a3428 roof shade
#b0583a red earth  #8a4430 red earth shade  #3e6a3e jungle green
#2e4e30 green shade  #6a8a54 green light  #6e6252 stone  #1a1410 shadow

Style: hard pixel edges, no anti-aliasing, no gradients, warm humid light
from the upper left, muted. No people, no text.
```

## 8 — Set-pieces: Copenhagen, 1807–1809

Used by: ch13 outdoor room (`kobenhavn1807`) and the commission door. 2×2
cells of 128×96, block 4 → **1024×768 px**. Door centred in cell 4.

```
Pixel-art background set-piece sheet, side view, flat orthographic, for a
historical adventure game set in Copenhagen in autumn 1807, after the
British bombardment. Exact grid: 2 columns x 2 rows of cells, each 128 game
px wide x 96 game px tall, no gaps, no labels. Every game pixel is a solid
4x4 block: image 1024x768 px. Background flat magenta #FF00FF. Each object
stands on the bottom pixel row, centred.

Cell 1: a section of earthen fortress rampart seen from the side: grassy
slope, a red-brick revetment wall at the bottom, a black iron cannon on a
wooden carriage poking through an embrasure at the top, about 120 px wide,
60 px high.
Cell 2: the main gate of a star-shaped citadel: a sandstone arched gateway
set into a grass rampart, a triangular pediment with a plain crest shape, a
wooden bridge plank at the bottom, about 90 px wide, 70 px high.
Cell 3: a row of three narrow Copenhagen townhouses, 3 storeys, ochre and
grey plaster, one of them burnt out: roofless, blackened window holes, a
charred gable, a little smoke.
Cell 4: a stately two-storey Baroque building in red brick with sandstone
trim, a hipped dark roof with dormers, a central door with a sandstone
surround exactly in the horizontal centre, about 120 px wide.

Use ONLY: #6a7a5a grass  #4e5e44 grass shade  #a85040 brick
#7a3a2e brick shade  #d8c8a0 sandstone  #b0a07c sandstone shade
#c8a868 ochre plaster  #8a8a90 grey plaster  #3a3440 roof slate
#2a2630 iron/soot  #1a1410 deep shadow  #c8c4cc smoke

Style: hard pixel edges, no anti-aliasing, no gradients, overcast autumn
light from the upper left, muted and slightly cold. No people, no text, no
flags.
```

## 9 — Set-pieces: Fredrikstad fortress town (1740–1829)

Used by: ch15 outdoor room (`fredrikstad`). 2×2 cells of 128×96, block 4 →
**1024×768 px**. The drawing house (`tegnehuset`) itself is code art (a small
red-painted timber house with the kit on `claude/project-thread-yhqt5t`); this
sheet only covers the shapes the kit can't do.

```
Pixel-art background set-piece sheet, side view, flat orthographic, for a
historical adventure game set in the fortress town of Fredrikstad, Norway,
around 1790. Exact grid: 2 columns x 2 rows of cells, each 128 game px wide
x 96 game px tall, no gaps, no labels. Every game pixel is a solid 4x4 block:
image 1024x768 px. Background flat magenta #FF00FF. Each object stands on
the bottom pixel row, centred.

Cell 1: a bastion of a star fortress seen from the side: a steep grassy
earthwork with a stone-faced base and a water-filled moat edge along the
bottom, one cannon at the top, about 124 px wide, 56 px high.
Cell 2: a fortress town gate: a plain arched gate through the rampart, with
a small timber guardhouse with a red tile roof on top, about 100 px wide.
Cell 3: a two-masted wooden coastal cargo ship (galeas) moored, hull dark
tarred wood, sails furled, about 110 px long, 80 px to the mast tops, the
waterline on the bottom row.
Cell 4: a timber quay with mooring posts, stacked sawn planks, two barrels
and a coil of rope, 124 px wide, 24 px high.

Use ONLY: #6a7a5a grass  #4e5e44 grass shade  #8a8478 grey stone
#6a6458 stone shade  #3a6a8a water  #4a7a98 water light  #a84a38 red paint
#7a3428 red shade  #5e4a34 timber  #3e3024 tarred wood  #d8d0c0 furled sail
#1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, cool northern light
from the upper left, muted. No people, no text, no flags.
```

## 10 — Set-pieces: Kimberley diamond fields (schematic, 1870s)

Used by: ch12 outdoor room (`kimberley`). The chapter calls its Kimberley
"schematisk": it is a picture of a place named in a 1934 book, so keep it
generic, not a reconstruction. 2×2 cells of 128×96, block 4 → **1024×768 px**.

```
Pixel-art background set-piece sheet, side view, flat orthographic, for a
historical adventure game, a generic diamond-digging camp in the dry
southern African interior in the 1870s. Exact grid: 2 columns x 2 rows of
cells, each 128 game px wide x 96 game px tall, no gaps, no labels. Every
game pixel is a solid 4x4 block: image 1024x768 px. Background flat magenta
#FF00FF. Each object stands on the bottom pixel row, centred.

Cell 1: the rim of a huge open pit seen from the side: the ground ends in a
sharp drop at the right, layered yellow and blue-grey earth walls going
down, a tangle of thin haulage ropes running down into the pit from wooden
staging at the rim.
Cell 2: a timber headframe / hauling gantry with a big wooden wheel at the
top, about 50 px wide, 80 px tall, a bucket hanging on a rope.
Cell 3: two small corrugated-iron shacks side by side with lean-to roofs,
one with a canvas awning and a water barrel.
Cell 4: a sorting table on trestles with sieves and a heap of gravel, and a
low thorn bush.

Use ONLY: #d8b878 dry yellow earth  #b0905a earth shade  #7a8a94 blue
ground  #5a6a74 blue ground shade  #9aa0a4 corrugated iron
#6e747a iron shade  #8a5e3a timber  #5e3e24 timber shade  #e0d8c0 canvas
#6a7a4a dry bush  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, harsh dry midday
light from the upper left, dusty and muted. No people, no text.
```

## 11 — Outdoor props, 1740–1950

Used by: ch10 (flag change 1917), ch11 (Danish cemetery, foundation stone),
ch12 (war grave), ch13 and ch15 (cannon, sentry box), ch15 (survey gear).
Cells 32×32 game px, 6 columns × 3 rows, block 8 → **1536×768 px**.

```
Pixel-art prop spritesheet, side view, flat orthographic, for a historical
adventure game. Exact grid: 6 columns x 3 rows of cells, each 32 game px
wide x 32 game px tall, no gaps, no labels. Every game pixel is a solid 8x8
block: image 1536x768 px. Background flat magenta #FF00FF. Each prop stands
on the bottom pixel row, centred.

Row 1: 1 white flagpole with a red flag with a white Scandinavian cross,
flag waving | 2 same flag, second waving frame | 3 white flagpole with a
striped red-white flag with a blue canton (simplified, no stars detail),
waving | 4 same, second frame | 5 a plain white wooden grave cross | 6 a
small grey granite grave stone with a rounded top and a blank face
Row 2: 7 a squat foundation stone with a blank bronze plaque | 8 a
black iron cannon on a red-brown wooden carriage | 9 a striped red-and-white
wooden sentry box | 10 a brass surveying instrument (theodolite) on a wooden
tripod | 11 a plane table (drawing board on a tripod) with a sheet of paper
| 12 a stone milestone
Row 3: 13 an oil street lantern on a short iron post, lit | 14 same, unlit
| 15 a two-wheel ox-cart with a canvas cover | 16 a bundle of cut sugar
cane | 17 a wooden barrel and a crate | 18 a newspaper bundle on a stool

Use ONLY: #e8e2d0 white  #c8c0a8 white shade  #c8342c red
#1e3a6a blue  #8a8478 grey stone  #6a6458 stone shade  #2a2630 iron
#c9a227 brass  #8a5e3a wood  #5e3e24 wood shade  #f2d060 lamp light
#4e6a3e green  #1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, light from upper
left, muted. No text.
```

## 12 — Period interior pieces

Replaces the 1932 office (iron stove, "JANUAR" calendar) in: ch08
`herregarden` (manor parlour 1792), ch10 `stationen` (tropical station office
1918), ch11 `kontoret` (plantation office 1930s), ch13 `kommissionen` (war
commission room 1808), ch15 `tegnehuset` (fortress drawing office 1790s).
Walls, floors and windows stay code art; these are the furniture pieces.
Cells 48×48 game px, 6 columns × 3 rows, block 4 → **1152×576 px**.

```
Pixel-art interior furniture spritesheet, side view, flat orthographic, for
a historical adventure game. Exact grid: 6 columns x 3 rows of cells, each
48 game px wide x 48 game px tall, no gaps, no labels. Every game pixel is a
solid 4x4 block: image 1152x576 px. Background flat magenta #FF00FF. Each
piece stands on the bottom pixel row, centred (wall pieces hang centred).

Row 1, Danish manor parlour 1792 and war commission 1808:
1 a tall white-glazed tile stove with a rounded top | 2 a longcase clock in
dark wood | 3 a long table with a green baize cloth, papers and an inkwell |
4 a three-branch brass candlestick on a small stand, candles lit | 5 same
candlestick, flames flickered | 6 a gilt-framed oval portrait of a man in a
powdered wig (no recognisable face)
Row 2, fortress drawing office 1790s:
7 a slanted drafting table with a large unrolled fortress plan |
8 a wide flat map chest with shallow drawers | 9 an inkwell with a quill
and a pair of brass dividers | 10 a rolled-maps rack on the wall |
11 a wooden armchair | 12 a small shelf with bound ledgers
Row 3, tropical offices 1918-1950:
13 a ceiling fan, blades in one position (hangs from the top row) |
14 same fan, blades rotated 45 degrees | 15 a tall window with green
louvred shutters open | 16 a wooden filing cabinet of small card drawers |
17 a framed wall map of plantation lots (blank grid, no text) | 18 a desk
with a typewriter and a kerosene lamp

Use ONLY: #e8e2d0 white  #c8c0a8 white shade  #5e3e24 dark wood
#8a5e3a wood  #3e6a4a green baize  #3e6a5a shutter green  #c9a227 brass
#f2d060 flame  #e8dcc0 paper  #6a7a8a blue tile pattern  #2a2630 iron
#1a1410 deep shadow

Style: hard pixel edges, no anti-aliasing, no gradients, warm indoor light
from the upper left, muted. No text.
```

---

## Not needed

- New `woman`/`man` faces per character: `look` colours already vary them.
- Documents, letters and church-book close-ups: puzzles and clues are text.
- Archive (ch09, ch14): the existing archive room fits both.
- Arends (ch12, 1934) and Berit (ch09, ch14) fit the existing `elder`.

# SPOR — Art backlog

Working log of concrete art problems, what was fixed and what remains.
Created during the December 2026 art overhaul pass. Where a fix landed,
the entry is marked **[FIXED]** with the files touched; everything else is
prioritised work with acceptance criteria.

## P0 — Location identity (was the single biggest failure)

**Problem.** All 24 chapters shared 7 outdoor painters and 8 interior
painters with zero per-chapter variation. St. Croix rendered as a green
Danish meadow, Eldorado as brown dirt, Kimberley as a snowy Danish street,
Copenhagen 1807 as a winter street — each "fixed" only by a small signpost
prop. Evidence: screenshots of ch10/11/12 before the pass (green field +
"SLOB EXP. STATION" sign; snow-covered brick house + "KIMBERLEY" sign).

**Fix [FIXED].** A per-chapter `LOOKS` table in `docs/rooms.js`, keyed by
`V.chapterId` (exposed from `docs/engine.js` `worldView()`), drives:

- sky/ground/path/hill palettes and weather gates (`noSnow`, `night`,
  `day`, `noStars`) for every outdoor painter;
- a landmark pass (`LMARK`): palms + sugar-mill tower + field wall
  (St. Croix), yerba rows + araucaria + mission (Eldorado), headframe +
  iron shacks + mullock heaps + open pit (Kimberley), burnt gables +
  rampart cannon + smoke + ember glow (Copenhagen 1807), fortress tower +
  bastion + galeas (Fredrikstad, Helsingør, 1801), brick gables + print
  shop + gas lamps + lit windows (Copenhagen 1886), thatch barn + hawthorn
  + church (Fuglslev), heath mounds + peat stack + water mill + factory
  hall (Silkeborg), manor + stone gate + avenues + grain field
  (Vosnæsgaard, Herlufmagle);
- themed office interiors via `LOOKS[...].office`: cream/green tropical
  station (ch10, louvred window, ceiling fan, potted palm), adobe
  plantation office with paper bales (ch11), dark-green war commission
  with green baize + candles (ch13), blue-grey drawing office with map
  rack (ch15), wood-panelled print shop with type rack (ch16); the
  1932 register office keeps its own look;
- the archive reading room rebuilt: wainscot panelling, labelled book
  spines, tilted ladder, reading table with green banker's lamp, card
  cabinet with brass knobs, wall clock, light shaft, dust motes.

**Acceptance criteria.** Every chapter's main scene is identifiable from
art alone in a blind screenshot test; no chapter shows a sky/ground/landmark
that contradicts its place and date. Met for ch4, 8, 10-13, 15-18, 20, 22,
23; Danish defaults (ch1-3, 5-7) intentionally keep their original look.

## P1 — Set-piece sheet errors (magenta holes)

**Problem.** The background keyer used a loose "pinkish" test that ate pale
art connected to the magenta background: Helsingør cell 1 lost half its
bastion base, Herlufmagle cell 3 had holes through the grain field, cell 4
had streaks through both thatch roofs, minor specks in Silkeborg's
waterline.

**Fix [FIXED].** Tight keyer (magenta/salmon family only: `r-g > 50`,
`b-g >= -10`, `r > 150`) in `scripts/run_pack2_2x.py`, then re-normalized
at double cell resolution from the 1152×864 sources. Hole metrics after:
Helsingør c1 6736→16, Herlufmagle c3 10352→0, c4 1296→32 (block-4 px).
Interior magenta that remains is legitimate transparency (fence gaps, gate
bars, rigging).

## P1 — Resolution doubling of all spritesheets

**Fix [FIXED].** All 17 sheet PNGs now export at doubled logical cell size,
same block factor, magenta background:

| Sheet | Old cell | New cell | Old PNG | New PNG |
|---|---|---|---|---|
| setpieces 2×2 | 128×96 | 256×192 | 1024×768 | 2048×1536 |
| props 6×3 | 32×32 | 64×64 | 1536×768 | 3072×1536 |
| interiors 6×3 | 48×48 | 96×96 | 1152×576 | 2304×1152 |
| critters 4×6 | 16×12 | 32×24 | 512×576 | 1024×1152 |

- Pack-2 sheets (AI sources available) re-normalized from source → real
  added texture.
- Pack-1 sheets (no sources in repo) upscaled exactly, with restrained
  1-px mottle on the largest flat fields (palette-neighbour tones,
  deterministic seed) and grass tufts on outdoor ground strips. No roof
  banding — the art already carries roof texture; extra synthetic banding
  was tried and rejected as noise.
- Workshop sheet: the lost chest is drawn (heavy wood, iron straps, brass
  hasp, in-sheet palette) in cell 16 and the wash tub moved to cell 17,
  completing the prompt's 18-piece row.

**Acceptance criteria.** Silhouettes read at game size; no off-palette
pixels introduced (palette reuse enforced); no sheet below 2× cell spec.

## P1 — Johannes readability

**Fix [FIXED].** `tools/make_atlas.py`: fuller hair silhouette with a front
quiff, hair falling past the ear, and a short scarf tail with tapered tip
on the chest in all torso poses. Frame grid (12×20), frame order, walk
cycle indices and `validate()` rules untouched; `atlas.json` and
`sprites.js` regenerated via the generator. Verified in-game at 8× zoom.

## P2 — Remaining work (not yet done)

1. **[PARTLY FIXED] Old men drawn as old women.** The `elder` base is an old
   woman (bun, glasses, skirt), yet 18 old men used it (Rasmus, Mads, the
   generals, the viceadmiral, H. D. Lind, ...). A fourth base `oldman`
   (grey hair round a balding crown, side-whiskers, trousers; same 18
   frames) was added in `tools/make_actors.py`, allowed in
   `build_chapters.py`, and those NPCs moved to it. `elder` now means an old
   woman only; the archivists and the women keep it.
   **[FIXED] New bases.** Two more bases in `tools/make_actors.py`:
   `soldier` (black bicorne, high collar in the facing colour, white
   crossbelt and buttons, trousers) for Bielefeldt, the regimental clerk,
   Knud Giedde, Hans Christopher Gedde (ch13, ch22), Ove Samuel and
   Christian Gedde of Møn; `maid` (headscarf and white apron) for the
   water-carrier on St. Croix, the girl at the well, Hansine, Kirsten and
   Ida. `dress()` lays the uniform and apron over the shared body, so all
   six bases keep the same 18 frames.
   **[FIXED] Larger frames.** The whole cast moved from 12×20 to 16×24
   (December 2026): Johannes (`tools/make_atlas.py`) and the six NPC bases
   (`tools/make_actors.py`) were redrawn with a 10-row head (ear, eye,
   nose, mouth in a new skin-shade colour `m`, which the engine derives from
   each NPC's skin), a 7-row torso and 7-row legs; the walk cycle, frame
   order and animation contract are unchanged. The engine takes figure size
   from the sprite data (`AT.fw/fh`, NPC frame size) instead of 12/20.
   Buildings: `house()` grows any building whose door is under 28 px
   (wall and door gain the difference, windows keep their place relative to
   eaves and sill, lean-tos grow too). Mark painters with doors people use
   (printshop, shackRow, thatchRow, the yellow barn, the mill) were raised by
   hand. Interiors already had the headroom.
2. **Critter maps redrawn [FIXED].** The seven runtime animals in
   `CRIT` (rooms.js) were blobs: single-px combs, no eyes, stick legs.
   Every frame was redrawn facing right with real anatomy — hen (comb,
   eye, wing band, peck reaching the ground), cat (ears, green eye,
   curled tail, four-paw walk), dog (raised tail, ear, muzzle, chest
   highlight, two-row legs), cow (horns, eye, muzzle, udder, tail tuft,
   leg stride, graze reaching grass), sheep (wool shading, black face
   with eye, graze to the ground), goose (neck curve, hiss with the
   neck stretched out) and horse (mane, eye, muzzle, hooves, a grazing
   `down` frame that reaches the grass). Frame names and the engine's
   `critterFrame()` contract unchanged; validated for uniform widths,
   ground contact and palette coverage by `scripts/render_critters_node.js`
   (proof sheet + browser screenshots in ch01/ch08/ch17). The unused
   import-sheet toucan/mongoose rows stay as documentation of the
   user-provided pipeline.
3. **[FIXED] Building variety inside themed chapters.** Done in pass 3
   below; every farm/street/coast main scene now has local buildings or
   none (night streets carry their own marks). ch33 Tønsberg got
   `tonsbergTrek` (oxblood timber byfoged office, door on the x 240
   hotspot, `coastX`). Original note: Landmarks carry identity,
   but the `house()` shells (Nybøl barn/house) still appear in themed
   chapters where a local building style would be better (e.g. yellow-
   brick Fuglslev farmhouse, half-timbered Herlufmagle stuehuse). Extend
   `B.*` building configs per look.
4. **[FIXED] Journal and UI artwork.** `panel()` and `button()` in
   engine.js now draw pixel-art frames: notched black outline, gold rule
   with a shaded inner rule, corner rivets, lit top/left and shaded
   bottom/right on buttons. Interiors and text are unchanged, so
   readability holds. Original note: Dialogue boxes, journal pages and buttons
   are functional but plain (VT323 + boxes). The old processed
   journal/UI board was removed in the repo tidy-up and is still in git
   history if its frame/icon references are wanted. Readability must not
   regress.
5. **[FIXED] NPC prompt sheets.** The nine period designs are now 16x24 bases in
   `tools/make_actors.py` and used by the NPCs they were drawn for (see
   `assets/spritesheets/npc/README.md`). NPCs also carry `look.wear` (beards,
   hats, shawls, canes, spectacles, pipes). Animals redrawn to scale
   (`tools/make_critters.py`); `tools/proportions_check.js` guards the scale.
   Earlier note: The runtime now has
   six procedural bases (man, woman, elder, oldman, soldier, maid) that
   cover every NPC; wiring the sheets is only worth it together with the
   larger-frame upgrade in item 1. Original note: `assets/spritesheets/npc/` (user-provided
   pipeline, zip + contact sheet) stays as-is; wiring the 9 documented
   bases into the runtime is a separate integration task with its own
   pivot/baseline verification.
6. **[FIXED, see "Light" below] Sun position coherence.** The default sunset scenes put the sun at a
   fixed screen x regardless of cam; themed day scenes have no sun disc.
   A per-look sun/moon position would stabilise lighting direction.

## P2 — December 2026 pass 2: chapters 25-30 [FIXED]

Chapters 25-27 were written after the scene-theme pass and chapters 28-30
are new; all six now have their own look, and one global art error was
found and repaired in the process:

- **Weather was global, not per-chapter [FIXED].** The `FX.street` layer
  painted falling snow on *every* street room: Bangkok 1912, spring Møn
  1657, Magleby 1665-1719, red-dust Kimberley 1934 and the October 1807
  bombardment night all snowed. `FX.street` now reads the chapter look and
  only draws snow when a look opts in (`weather: 'snow'`): ch16, ch20 and
  ch22 (census day 1 February 1801) keep their shipped snow; ch03 (spring/
  summer 1932) gets a minimal `{ weather: 'none' }` entry; chapters without
  a look entry (ch02's January 1932) keep the default.
- **LOOKS for ch25-30 [FIXED].** ch25 Bangkok (tropical sky, dusty road,
  the Chao Phraya as the horizon band, palms, power lines, a tramway wagon,
  a rice barge and steam launch, and a Siam Electric office with louvred
  window, fan, potted palm and pale-green walls); ch26 Møn (spring over the
  sound, chalk cliff, galeas, brick gables, hawthorn); ch27 Tyrstinggaard
  (autumn dusk farm); ch29 Magleby (spring green, thatch cottage row,
  church far, field wall); ch30 Nybøl 1940 (grey November, dry-grass tuft
  override `tuftC`/`tuftC2`, bare elms, henhouse with wire run).
- **New landmark painters [FIXED].** `powerLines`, `tramway`, `riverBarge`,
  `chalkCliff` (solid mass with striations and green cap, anchored to the
  sea band — first attempt drew segmented blocks that read as pickets),
  `thatchRow`, `henhouse`, `bareTrees`. `street` learned a `noWorks` flag
  so the Egernsund brickworks silhouette can be skipped; `farm` learned
  `tuftC`/`tuftC2` overrides.
- **Verified in-browser** via headless screenshots of ch25 (street + Siam
  Electric office), ch26 (cliff composition), ch27, ch28 archive, ch29
  (thatch row) and ch30 (November farm) — no snow in tropical/spring
  scenes, landmarks readable at game size.

**Acceptance criteria.** Same as P0: every chapter's main scene
identifiable from art alone; nothing contradicts place and date — now
including weather.

## P2 — December 2026 pass 3: local buildings for themed chapters [FIXED]

The audit of the themed outdoor scenes found four **wrong-building errors**
and finished backlog item 3 (building variety):

- **Egernsund 1932 stood in Fredrikstad 1801 and Helsingør 1778-1843
  [FIXED].** The `street` painter hardcoded the 1932 yellow-brick birth
  house, the 1932 register office (mansard roof, REGISTER sign), the
  Egernsund brickworks silhouette and two gas lamps into every street
  chapter without flags. ch20 and ch22 now get their own buildings:
  `helsingorStue` (plaster gable-to-street house, fanlight door) +
  `helsingorPakhus` (tarred harbour warehouse with hoist hatch), and
  `fredrikstadGaar` (ochre timber gård nr. 18, lit gable window) +
  `fredrikstadExer` (plaster garrison block with the Dannebrog on its
  pole), with `noWorks` and `noLamps` (gas lamps post-date both streets).
- **Snogbæk's fisherman cottage stood in Fredrikstad 1740-1829 [FIXED].**
  The `coast` painter hardcoded `B.snogbaek` — including its front()
  court notice, which is ch03's puzzle prop — so ch15's harbour showed it.
  ch15 now sets `noHouse: true` (the bastion, fortress tower and galeas
  carry the scene).
- **The Nybøl farmhouses stood in Eldorado [FIXED].** ch11's look sets
  `noHouses: true`, but the `farm` painter ignored the flag and drew
  Nybøl's barn and house in Misiones; the flag is now respected.
- **grainField stalks grew through the house walls [FIXED].** The mark
  pass drew after the buildings, so ch23's wheat stripe cut across the
  façades. `grainField` now draws before the houses, the other marks
  keep their order.

New per-look building keys ( painters fall back to the originals ):
`farm` reads `stueB`/`barnB`, `street` reads `homeB`/`officeB`, `coast`
reads `coastB`. Thirteen new configs in `B`: `vosnaesStue` (half-timbered,
bread oven, its door kept on the x=387 hotspot), `vosnaesBarn` (brick
arch threshing gate), `fuglslevHouse` (yellow Djursland brick), 
`fuglslevSmithy` (tarred timber, glowing forge window, smoking chimney —
stands under the x=500 «smeden» hotspot), `herlufmagleStue`,
`herlufmagleLaenge`, `tyrstingStue` (shutters, firewood), `tyrstingBarn`,
`hovenStue` (peat lean-to), `helsingorStue`, `helsingorPakhus`,
`fredrikstadGaar`, `fredrikstadExer`; ch18 reuses `vosnaesBarn`. ch01/ch30 keep the Nybøl originals;
ch02/ch03 keep Egernsund and Snogbæk.

**Acceptance criteria.** No building contradicts its chapter's place and
date; every themed farm/street/coast scene carries local architecture.
Verified in-browser (warp + screenshot per chapter) and by a Node painter
smoke test over all themed chapter ids at two camera positions.

## Chapters 31-33 (new)

- ch31 «Kommissærens datter» (Viborggaard, Herlufmagle, januar 1893): winter
  farm look on the manor config (`manorFar`, `avenue`, `bareTrees`;
  `herlufmagleStue`/`herlufmagleLaenge` reused). No new sheet needed.
- ch32 «Smeden og gårdkøbet» (Fuglslev, sommer 1803): summer palette on the
  Fuglslev config (`fuglslevHouse`/`fuglslevSmithy`). No new sheet needed.
- ch33 «Skiftet i Tønsberg» (Tønsberg, efterår 1790): new Norwegian harbour
  coast look (sea, `galeas`, `bareTrees`, `hawthorn`). A timber-houses coast
  building config (`tonsbergTrek`) is proposed for a later pass — the chapter
  ships with the coast default until then.

## Light: one direction per scene, colour ramps, pixel-clean edges [FIXED]

Came out of reviewing Jonas Hietala's "Pixel art for an incompetent artist"
(Dec 2026) and its Hacker News thread: build art from geometry, light it from
one direction, round to a few steps, and keep edges pixel-exact.

- **Light per scene** (`LIGHTS`, `ROOM_LIGHT`, `lightOf` in `rooms.js`). Every
  outdoor scene gets a light from its sky: `dusk` (the low sun on the left of
  the farm sunset), `day` (a high sun up on the left), `dayR` (Dalsgård's sun
  on the right), `moon` (weak, cool, night scenes), `grey` (Nordenbro's
  overcast). A look can name a preset or its own `{x, y, z, shadow, light,
  str}`, or turn it off with `light: false`. The title screen is unlit.
- **Colour ramps.** Each colour moves along a ramp toward the scene's shadow
  colour (hue-shifted, never grey) or its light colour. `house()` records
  where light falls (`lightSpan`, `roofSpan`) and one pass per building
  (`lightPass`) moves those pixels, so a shadow keeps the brick or tile under
  it. Cast shadows: eaves on the wall, window and door reveals, sills,
  chimneys and dormers on the roof (a dormer's shadow starts at the top of
  its gable and widens toward the eaves), the building on the ground. The
  sunward outline catches a rim, the far one falls into shade.
- **Day sun.** `daySun()` draws the sun where day light comes from, on looks
  with their own sky (`noSun: true` opts out).
- **Feet.** People and animals cast a short ground shadow away from the light
  (`footShadows`, called by the engine before it draws them).
- **Pixel-exact shapes.** `disc`, `poly`, `clipPoly` replace canvas arcs and
  paths (suns, glows, hills, gable walls, light shafts, the clock ring, the
  bell-ring effect), which used to smooth their edges into off-palette
  in-between colours. Colours per main scene fell by roughly a third to a
  half (e.g. ch01 492→282, ch06 513→222, ch23 570→270).
- **Art check.** `tools/art_check.js` renders every chapter's main scene and
  writes a colour and a greyscale contact sheet plus a colour count. Use the
  greyscale sheet to check that buildings and people read without colour.

- **Ramp tones [FIXED].** In a lit scene `rampHouse()` replaces each
  material's hand-picked dark and light tone (walls, roofs, ridges,
  chimneys, dormer walls, lean-tos) with steps on its own ramp: one step
  toward the scene's shadow colour for `d`, one toward its light for `l`,
  two down for a ridge. Unlit scenes keep the configs as written.
- **Settling snow [FIXED].** Snowy buildings (`roof.snow` or `yard.snow`)
  get snow on every edge with nothing above it: ridges, chimney caps,
  dormers, lean-tos, barrels and benches; two pixels deep where the surface
  runs flat. `settleSnow()` finds those edges by drawing the building once,
  unlit, on a clear canvas, and caches them per building.
- **Lit figures [FIXED].** Johannes, the NPCs and the animals catch the light
  on the side it comes from, on their heads when the sun is high, and fall
  into shade on the far edge (`litFigure()`; the engine's `drawLit()` draws
  each figure once more on a scratch canvas to learn its outline).

## Lamps at dusk and night, indoor fix, ch08 sky [FIXED]

- **Lamp light.** Lit gas lamps, door lamps and lit windows register in
  `V.lamps`; after the figures are drawn `lampPass()` warms what is under
  them in two stepped rings: a halo round the flame, a pool on the ground
  that also lights the legs of anyone in it, and a thin spill in front of
  lit windows. Only in `dusk` (weaker) and `moon` light.
- **Indoors.** `lightOf()` now lights only the outdoor rooms in
  `ROOM_LIGHT`; before this, interiors of day and night chapters picked up
  sun or moon shadows on their figures.
- **ch08** (Vosnæsgaard, a day look) had no sky of its own and showed the
  farm sunset; it now has a day sky, so its sun is drawn and matches its
  light.

## Readability: figures stand apart from the background [FIXED]

Greyscale review of every main scene (tools/art_check.js sheet-grey.png):
people and animals are small and mid-grey, so in many scenes they melted
into the ground (worst outdoors: ch05, ch11, ch26, ch27, ch30; the archive
chapters at ~80 %). `separateFigure()` (rooms.js, called from the engine's
`drawLit()` for every person and animal) checks each edge pixel of the
figure against the pixel next to it outside; where they are less than 40
apart in luminance it pushes the edge pixel away, darker against a light
background, lighter against a dark one. The sprite keeps its size. The art
check reports the share of low-contrast edges per chapter before the fix.

**ch13 [FIXED].** The burnt gables of Copenhagen 1807 were near-black on a
dark ground. They now stand against a ragged plume of firelight from the
fires behind them, with brick courses, ember-lit broken tops, fire still in
the window mouths, glowing rubble at their feet that lights the street
(a low `lampPass` pool), and smoke lit from below.

Not pursued: a fixed accent colour and roof outline per building *type*.
That advice was for a city builder full of near-identical buildings; SPOR
shows one or two unique buildings per scene, and the greyscale sheet
already separates them by roof shape and material.

## Rules this work follows

- Meaningful detail only: shape recognition, material definition, depth,
  lighting, atmosphere, historical character, readability.
- No global colour filters; each environment gets its own palette via
  `LOOKS`.
- Runtime contracts preserved: frame sizes, frame order, pivot/baseline,
  hotspot positions (themed offices keep door/stove/clock/desk/ledgers/
  window at the same x), nearest-neighbour scaling, offline caching.

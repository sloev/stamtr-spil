# SPOR — Asset inventory and ingestion notes

**Status:** Concept inventory ingested; production assets not yet approved  
**Reference image:** `/grok_1796558297779.jpg`  
**Image size:** 1280 × 720 px (JPEG)  
**Purpose:** Visual reference and candidate inventory for future production art

## 1. What was ingested

The repository-root image is a second, expanded pixel-art concept board. It is now part of the project's art-reference record. It contains three broad bands:

1. Expanded characters and character poses.
2. Location/background vignettes and parallax/background studies.
3. Objects, documents and investigation props.

The board has decorative headings, labels and panel borders. It is a presentation sheet, not a clean, uniform sprite atlas. Individual cells have different dimensions, some character groups are pose studies rather than complete animation strips, and text is baked into the image. Do not feed the full board directly to the runtime as a spritesheet or assume automated slicing will produce usable frames.

## 2. Expanded character inventory

### Player explorer
Additional candidate poses/states shown or requested:
- Walk, crouch, climb/step over an obstacle.
- Hold/use lantern.
- Surprised reaction.
- Think, examine and write in journal.

Keep these as separate animation/state requirements. A pose shown once is not proof of a complete animation cycle.

### Historical and supporting characters
- Else Gedde Jensen: serving/work poses, carrying a basket, protective/concerned expressions.
- Sophus Petersen: farming, reading a letter, later-life/illness portrayal.
- Peter Petersen: Sophus's father / Paakjær farm context.
- Anna Cathrine Marie Petersen: Sophus's mother.
- Jørgen Petersen: farm and household context connected with Else's 1930 service.
- Edvard Hammer Gedde.
- Paula Mathilde (Christle) Gedde — spelling and identity to verify against research.
- Evald Johannes Gaardsted-Jørgensen: teacher / priest / author.
- Gerda Frederiksen.
- Axel Erik Holgersen: cooper / barrel-maker.
- Young officer-cadet variant and extra gesture studies for officers and Claus Gaardsted.

Earlier board cast remains in the overall inventory: player explorer, Claus and Jochum Gaardsted, Sophus, Else, Wilhelm Krogh, Emil/Eduardo Gedde, Ove Samuel Gedde, Hans Christopher Gedde, Christian Gedde, Charlotte von Geidem, Major Knud Giedde, Marius “Kongen af Langø”, Laurits Larsen, Kresten, young Fischer, Olaf Gedde and archivist/guide.

All names, spellings, dates, roles, kinship and chronology are research leads until checked against approved cited sources. The visual designs are interpretations, not authenticated portraits.

## 3. Expanded location and environment inventory

- Paakjær farmyard and a 1930 kitchen interior.
- Nybøl church path.
- Bogensholm estate fields and gate.
- St Croix experimental station.
- Eldorado church and plantation house.
- Møn fortress walls and office.
- Langeland coastal farm.
- Archive reading room.
- Ship deck and harbour for emigration scenes.
- Kimberley diggings.
- Night path illuminated by a lantern.
- Winter farmstead and snow-covered fields.
- Parallax/background layers: dunes, trees, clouds and distant landscape.

Earlier location candidates remain: Vosnæsgaard; Langeland/Langø harbour and coast; Shanghai treaty-port reference; officer's study; marked-stone path; parish archive and other Danish farm/churchyard environments.

Period accuracy matters. The 1930 kitchen, military settings, colonial-era locations and migration scenes need separate visual research. Colonial locations must be framed through the historical lives and evidence, not exotic spectacle; the art must not romanticize exploitation or imply that a plantation or institution was benign.

## 4. Expanded artifact and interaction inventory

- 1932 sealed papers / paternity-case document prop.
- 1657 royal chancery letter prop.
- Handwritten pedigree charts.
- Baptism spoon.
- Cooper's tools.
- Teacher's slate and chalk.
- Plantation sample bag.
- Emigration ticket / ship passage.
- Old camera (c.1895 visual reference).
- Large iron key; open satchel; magnifying glass.
- Military map case.
- Courland-inspired brooch/jewellery.
- Rough diamond.
- St Croix colonial seal.
- Journal page with ink stains and pressed flower.
- Rope; lit and unlit lantern; shovel; measuring chain.

Earlier props remain in scope as candidates: research journal, map with alternative routes, marked stone, sealed letter, probate/baptism records, watch, carpenter tools, plant sample, compass, ink and quill, official stamp, ship and family photograph.

A prop that resembles a historical record is not itself evidence. The 1932 papers, 1657 letter, pedigree charts, seals, tickets and photographs must be either (a) clearly fictional game documents, or (b) faithful, rights-cleared reproductions with a source ID and provenance. Never create a plausible fake archival item and present it as genuine.

## 5. Production breakdown

Turn the concept board into independent source files and runtime exports:

1. **Character sheets:** one character per sheet or tightly controlled character atlas; consistent frame cell, baseline, pivot, palette and transparent background.
2. **Animation strips:** named frame order for idle, walk, crouch, climb, lantern, examine, write and required gestures. Only create cycles where motion is needed.
3. **Environment tilesets:** ground, walls, roofs, doors, windows, furniture, vegetation, water, snow and collision variants. Location vignettes are mood/layout references, not tiles.
4. **Location backdrops:** separate foreground, traversable midground and parallax layers; include day/night/season variants only where a story needs them.
5. **Props and inventory:** isolated transparent objects with consistent scale and interaction states (closed/open, lit/unlit, intact/handled).
6. **Documents and journal:** readable, zoomable clue illustrations and UI components; avoid baking essential text into low-resolution art.

Keep original concept boards, cleaned master art and optimized game exports separate. Preserve the original image unchanged.

## 6. Asset manifest requirements

Every production asset needs:
- Stable asset ID and human-readable name.
- Category and intended game use.
- Source image/file and source region or frame coordinates.
- Pixel dimensions, cell size, frame count and frame order.
- Pivot/baseline and collision/interaction footprint where relevant.
- Palette/version and transparency requirements.
- Creator, provenance, license/permission and attribution.
- Historical reference/source IDs where a real person, place or artifact is depicted.
- Status: concept, needs research, approved for production, production-ready, integrated, retired.

Do not infer licensing from the fact that an image is in the repository. Record the creator and rights before distributing extracted assets.

## 7. First-slice prioritization

Do not build the whole cast or all international locations at once. After the V0 story/research gate, select only:
- Player states needed by the actual movement and investigation mechanics.
- 3–5 story characters, with only the required expressions and gestures.
- One coherent region and its reusable tile set.
- One or two signature location backdrops.
- Essential clue props and document inspection views.
- A small set of UI/journal illustrations.

The remaining entries form the future art backlog. A tileset and a focused UI/journal sheet are likely higher-value next production references than a third broad character collage, but the selected story and tested mechanics decide the order.

## 8. Acceptance checks before integration

- Extracted assets have clean edges, no panel labels/borders and no accidental neighbouring pixels.
- Sprite dimensions and frame timing are consistent.
- Character feet align to a stable baseline; pivots do not jump between frames.
- Silhouettes and clues remain readable at actual game scale on phone and desktop.
- Tiles join without seams; collision shapes are tested independently of artwork.
- Parallax does not reduce contrast or hide interactables.
- Lighting variants preserve clue readability and accessible contrast.
- All source, license, attribution and historical provenance fields are complete.
- The full vertical slice works offline with all required art cached.


## 10. Newly added art boards (December 2026)

Six additional image files have now been found in the repository root and visually reviewed. They are preserved as reference boards; none has been sliced or wired into the game runtime.

| File | Contents | Intended use |
|---|---|---|
| `grok_1796558803290.jpg` | Outdoor terrain, grass/soil/stone/sand/water edges, flowers, shrubs, stumps, logs, fences, walls, timber framing, roofs, doors, windows, ladders and floor tiles | Farmstead/outdoor environment tileset reference |
| `grok_1796558814256.jpg` | Player explorer in front/side/back views, walk poses, crouch, reading/writing, lantern, climbing, surprise and thinking | Player character and animation reference |
| `grok_1796558862038.jpg` | Timber and stone interior pieces, doors, windows, curtains, shelves, cupboards, stove/fireplace, bed, desk, tables, chairs, stairs, crates and barrels | Interior/farmhouse/archive prop atlas reference |
| `grok_1796558865865.jpg` | Sealed letters, books, keys, lanterns, magnifiers, satchel, map, family tree, records, camera, shovel, rope, stamps, watch, compass and emigration ticket | Investigation and inventory prop reference |
| `grok_1796558869140.jpg` | Journal cover/open pages, parchment panels, dialogue boxes, buttons, status icons and decorative UI frames | Journal, dialogue and interface reference |
| `grok_1796558872569.jpg` | Older male character in several poses and young woman/servant character with basket and work poses | Sophus/Else-era character reference; confirm identities and period details before production |

### Technical inspection notes

- The six new boards appear to be 1280 × 720 JPEG images. Their original files are retained unchanged.
- The checkerboard visible behind characters and objects is part of the JPEG artwork, not a transparent alpha channel. These images therefore cannot be used directly as transparent runtime sprites.
- The sheets are visual concept boards, not guaranteed grid-aligned atlases. Objects and poses have differing bounds, spacing and scale. Do not slice them using guessed uniform cells.
- The art has a detailed, painterly pixel-art look. Before integration, establish a consistent in-game pixel density, character height, tile size, outline/shading treatment and camera scale so assets from different boards feel like one game.
- The outdoor sheet is the strongest environment starting point; the player sheet, interior sheet, props sheet and UI sheet provide a useful first production set. Still create clean transparent exports (PNG), named frames, source files and atlas metadata from the artist's editable masters.
- The UI board contains decorative frames but not production-ready Danish typography, responsive layouts, accessibility states or complete interaction behaviour. Treat it as visual direction only.
- Historical-looking documents and symbols remain fictional props unless separately matched to cited, rights-cleared archival sources. In particular, do not treat the drawn family tree, seals, letters or ticket as evidence.

## 11. Complete repository reference set

- `grok_1796558297779.jpg` — earlier expanded character, environment and artifact concept board.
- `grok_1796558803290.jpg` — outdoor terrain/building tiles reference.
- `grok_1796558814256.jpg` — player explorer poses and states.
- `grok_1796558862038.jpg` — interior architecture and furniture props.
- `grok_1796558865865.jpg` — investigation, inventory and document props.
- `grok_1796558869140.jpg` — journal and UI components.
- `grok_1796558872569.jpg` — historical character pose references.


## 12. First automated processing pass

The six detailed boards have now been processed in GitHub Actions by `tools/process_art.py`. The original JPEGs remain unchanged. The output is stored under `docs/assets/processed/` and includes transparent PNG cut-outs, full-sheet transparent previews, contact sheets and a source-coordinate manifest.

| Group | Output | Count |
|---|---|---:|
| Outdoor tiles | One intact transparent atlas; deliberately not auto-sliced because connected terrain edges and shadows make automatic component slicing unsafe | 1 |
| Player | Individual transparent pose crops | 19 |
| Interior props | Individual transparent object crops | 79 |
| Investigation props | Individual transparent object/document crops | 69 |
| Journal/UI | Individual transparent frame and icon crops | 19 |
| Historical characters | Individual transparent pose crops | 8 |
| **Total** | **Reviewable output regions/assets** | **195** |

### Processing and quality notes

- The checkerboard is removed only where neutral background pixels connect to the image border. Enclosed white/light details are preserved by design.
- The outdoor atlas is retained as one transparent image; it needs deliberate tile slicing rather than guessed component boundaries.
- The extracted PNGs are first-pass cut-outs, not final approved game sprites. JPEG edge contamination can leave faint halos; connected components can split tiny details or merge touching objects. Contact sheets and individual PNGs must be visually checked before runtime integration.
- Character crops are still pose illustrations, not animation strips with verified frame timing. The player sheet's repeated front-facing poses and side-walk poses need to be grouped into named animation states manually.
- Some source sheets contain duplicate or alternate-size representations of the same prop. Keep all crops for now; deduplicate only after reviewing their visual quality and intended use.
- Documents, seals, maps, family trees and tickets are illustrative game props unless individually tied to verified source material. Do not present their generated writing or symbols as authentic archival evidence.
- The processing script is repeatable and runs when source boards or the script change. See `tools/process_art.py` and `.github/workflows/process-art.yml`.

**Processed output:** [Browse transparent PNGs, contact sheets and manifest](https://github.com/sloev/stamtr-spil/tree/main/docs/assets/processed)

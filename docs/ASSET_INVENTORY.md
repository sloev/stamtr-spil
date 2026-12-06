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

## 9. Reference file

- `grok_1796558297779.jpg` — expanded character, environment and artifact concept board, stored at repository root.

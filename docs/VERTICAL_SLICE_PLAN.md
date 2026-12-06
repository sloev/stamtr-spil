# Vertical Slice Plan — SPOR

**Status:** Active design and implementation; research-first Lorenz chapter prototype  
**Target experience:** One polished, self-contained 30-minute adventure  
**Audience:** Danish-speaking players aged 10–16  
**Platform:** Installable, offline-first browser game  
**Implementation baseline:** Existing static Canvas 2D prototype in `docs/`

## 1. Purpose

Prove that SPOR is enjoyable as an adventure game—not merely a technical demo—before scaling up world size, content production or release cadence.

The slice should demonstrate the complete player experience:

1. Arrive in a distinctive, atmospheric place.
2. Learn movement and interaction naturally.
3. Meet memorable characters and discover a mystery.
4. Explore optional routes and inspect meaningful objects.
5. Collect and compare clues in a useful journal.
6. Make a deduction and solve the mystery.
7. Unlock a satisfying conclusion and understand what was historical inspiration versus invented storytelling.
8. Save, leave the game, and continue later, including offline.

The target is approximately 30 minutes on a first playthrough. This is a design target to validate with playtests, not a hard timer.

## 2. Scope and non-goals

### Included in this slice

- One compact, connected region with a strong sense of place.
- A memorable opening and clear first objective.
- Approximately 3–5 characters with distinct voices and motivations.
- One central mystery with more than one plausible interpretation before the evidence is compared.
- Approximately 8–12 discoverable clues, including optional clues.
- A journal that separates **what the player discovered in the fiction** from **what the historical sources actually support**.
- A small range of platforming challenges, exploration secrets and one or more deduction puzzles.
- Graduated hints and a satisfying way forward if a player misses an optional clue.
- A polished visual and audio identity.
- Reliable local saving, export/import and offline reload.
- Visible accessibility and control settings.

### Explicitly out of scope

- CORVAX, multiplayer, public discovery, chat or accounts.
- Open-world scale, multiple chapters or a weekly content release cadence.
- An autonomous pipeline that turns new genealogy records directly into game stories.
- Large-scale engine migration before a measured technical decision.
- Live services, analytics requiring personal data, advertising or monetization.
- Any use of private genealogy material, DNA/match data, unreviewed OCR or identifying information about living people.

## 3. Story and historical-content approach

### Story premise

Create a fictional adventure inspired by a carefully selected historical place, period or documented research question. Use a fictional young protagonist. Supporting characters may be fictional composites. Do not make a living relative or an identifiable real child into a character.

The mystery should be emotionally engaging but safe for the target age range: curiosity, a puzzle, a forgotten object, conflicting accounts or an unexplained change—not graphic violence or frightening peril.

### Editorial rules

Every story element must be classified internally as one of:

- **Documented:** supported by reviewed, cited evidence.
- **Interpretation:** a reasoned explanation of evidence.
- **Hypothesis:** unresolved or contested.
- **Fiction:** invented for gameplay, dialogue, characters or connective narrative.

Never invent a quotation and attribute it to a real person. Reconstructed dialogue is fictional and must not be presented as a transcript. Do not turn uncertain claims into definitive plot facts.

### Two-layer journal

The journal must make a visible distinction between:

1. **Eventyrets spor** — clues, character statements and deductions that exist inside the fictional game.
2. **Historisk baggrund** — age-appropriate notes explaining which real sources or documented details inspired the material, what they support, and what remains uncertain.

A fictional clue must never look like a primary historical source. Historical references should identify source records in a readable way without exposing unnecessary personal data.

### Research selection gate

Before story production, choose one candidate theme from the curated public material in `sloev/tree`. Read and follow that repository's current research protocol before touching its contents. Use only approved public, reviewed material. Do not modify the tree repository as part of this milestone.

If a suitable, privacy-safe and well-supported historical anchor is not ready, build the slice around a wholly fictional mystery and label its historical context honestly. Do not force real genealogy into the story to meet the milestone.

## 4. Experience design

### Suggested 30-minute rhythm

| Segment | Approx. time | Player experience |
|---|---:|---|
| Opening | 3–5 min | Strong visual hook, controls introduced through play, first character |
| Exploration | 7–9 min | Traverse the region, meet characters, find initial clues |
| Investigation | 8–10 min | Compare evidence, revisit places, discover optional clues |
| Deduction | 5–7 min | Solve the central puzzle with optional hints |
| Resolution | 2–3 min | Reveal, consequence, journal reflection and next-story hook |

Timing is provisional. The slice should remain understandable for slower readers and players who need hints.

### Region structure

Build one cohesive location with a few visually distinct sub-areas connected by short routes. Include:

- A safe starting area where controls can be learned.
- A recognizable landmark that helps players orient themselves.
- At least one optional exploration route.
- A central investigation location.
- A final route or interaction unlocked by the player's deduction.

Avoid a maze-like layout. Important paths and interactable objects must be legible without relying on colour alone.

### Character and dialogue design

Each character should have a clear role in the mystery, a distinct speaking style and a reason to know only part of the story. Dialogue should be concise, natural Danish and readable at a comfortable pace. Important information must also be recoverable in the journal.

### Puzzle design

Use a mixture of observation, comparison and simple logic. Avoid arbitrary pixel hunting, obscure external knowledge and time pressure. Optional clues may deepen the interpretation but must not block completion. Hints should progress from a gentle nudge to a more explicit explanation.

## 5. Art, animation and sound direction

### Visual target

Establish a small, consistent pixel-art style before producing many assets.

- Use a tile and sprite scale that remains crisp on mobile and desktop; test 16×16 environment tiles and approximately 32×32 character frames as starting points, not immutable rules.
- Define a compact palette inspired by the selected setting and season.
- Create a one-page art guide covering palette, outline rules, lighting, tile edges, character proportions, animation timing and UI treatment.
- Give the region strong silhouettes and a few memorable landmarks.
- Use subtle environmental animation to make the world feel alive without distracting from clues.

### Character animation

Prioritize readable, expressive states over a large animation count: idle, walk/run, jump/fall, interact and a small set of dialogue/emotion poses. Avoid animation that obscures collision or makes interaction timing unclear.

### Sound

Create a restrained sound identity: ambient regional sound, short interaction feedback, a few character cues and a simple musical theme. All essential information conveyed by sound must also be available visually or through captions. Include independent music, effects and master volume controls. Confirm licenses and attribution for every external asset.

## 6. Technical decisions and implementation sequence

### Keep Canvas for the next slice, then reassess

Do not migrate to Phaser as a reflex. First improve the current Canvas prototype enough to build the slice and record where it becomes difficult: scene management, collision, animation, input, asset loading, debugging and performance.

At a short technical checkpoint, compare the cost of continuing with Canvas against a small Phaser spike. Choose based on measured implementation speed, maintainability, accessibility, mobile performance and asset workflow. Record the decision in the architecture documentation before expanding production.

### Save-system upgrade

Move durable game progress from localStorage to IndexedDB before the slice is considered complete.

Store versioned player progress, quest flags, inventory, clue discoveries and settings. Add schema migrations and safe transactional writes. Keep localStorage for small preferences only. Retain manual JSON export/import with validation, clear overwrite confirmation and a recoverable previous save. Never place private genealogy data in a save file.

### Offline and PWA

Verify that the installed app starts and the complete slice remains playable after the first successful load with the network disabled. Cache the app shell and required slice assets. An update failure must not block play or damage saves. Do not replace active content during a session.

### Quality automation

Add lightweight automated checks appropriate to the static prototype or chosen stack:

- JavaScript/TypeScript syntax and build checks.
- Content schema and broken-reference validation.
- Save export/import and migration tests.
- A basic playable-path / soft-lock checklist.
- Asset existence, dimensions and licensing metadata checks.
- PWA manifest and service-worker checks.

Keep the deployment path compatible with GitHub Pages from `main` / `docs` unless a deliberate, documented change is approved.

## 7. Accessibility and usability

Make accessibility discoverable from the title/pause menu, not hidden in documentation.

Minimum slice settings:

- Text size adjustment.
- Sound, music and effects volume.
- Reduced motion.
- Clear control guide and configurable or at least well-sized touch controls.
- Puzzle hint level.
- Readable contrast and interaction indicators.
- No essential clue communicated by colour or sound alone.

Test keyboard-only use, touch use, different screen sizes and browser zoom. Ensure dialogue and journal text can be read without rushing.

## 8. Milestones and deliverables

### V0 — Story brief and research gate

Deliver:
- One-page story brief and mystery solution.
- Selected research anchor or an explicit decision to use a fully fictional premise.
- Evidence ledger mapping documented details, interpretations, hypotheses and fiction.
- Privacy, age-suitability and rights review.
- Character list, region sketch and clue dependency map.

**Exit criteria:** The mystery is coherent on paper; every historical assertion has a traceable reviewed source; fiction is clearly marked; no disallowed personal data is used.

### V1 — Greybox playable path

Deliver:
- One connected region using placeholder art.
- Opening, traversal, NPC interaction and complete mystery path.
- All essential clues and journal entries.
- Hint path and a completable ending.

**Exit criteria:** A new player can complete the mystery without developer intervention; no soft locks; optional exploration is genuinely optional.

### V2 — Visual and audio pass

Deliver:
- Art guide and consistent environment/character assets.
- Character movement and interaction animations.
- Environmental ambience and sound feedback.
- Readable UI, journal and dialogue presentation.

**Exit criteria:** The region is visually coherent at target device sizes; clues remain legible; licensed assets are documented.

### V3 — Persistence, offline and accessibility

Deliver:
- IndexedDB saves and tested migration path.
- Export/import with validation and recovery behaviour.
- Offline cache for all slice assets.
- Visible accessibility settings and control help.

**Exit criteria:** A player can save, close, reopen offline and continue; import/export works on supported browsers; accessibility settings are usable.

### V4 — Playtest and polish

Deliver:
- Structured playtests with a small, appropriately consented group spanning the target age range.
- Observations on comprehension, navigation, puzzle difficulty, reading load and enjoyment.
- Prioritized fixes and a retested build.

**Exit criteria:** Players understand their objective, can find the necessary clues, can finish without hints if they wish (or use hints successfully), and can explain the distinction between fictional events and historical background.

### V5 — Slice release candidate

Deliver:
- Versioned, tested slice build.
- Danish proofreading.
- Privacy, historical integrity, licensing and accessibility sign-off.
- Known-issues list and rollback-ready deployment artifact.

**Exit criteria:** All release gates below pass. Only then plan the next region or content pack.

## 9. Playtest questions and success measures

Observe rather than over-explain. Ask players afterwards:

- What did you think the mystery was?
- Which clue changed your understanding?
- Did you know where you could go and what you could interact with?
- Were any conversations or journal entries too long or confusing?
- Did hints help without spoiling too much?
- Which character or place do you remember?
- What parts were historical background, and what parts were fictional?
- Could you save and resume without help?

Success is not defined by a single completion-time number. The slice succeeds when players can independently understand the goal, make progress, complete the mystery, recall at least one meaningful clue and distinguish fiction from historical context. Record completion, stuck points and qualitative feedback without collecting unnecessary personal information.

## 10. Release gates

Do not call the slice complete until:

- The central mystery is completable and has no known soft lock.
- All historical claims have reviewed provenance and correct evidence labels.
- Fictional composites and invented dialogue are not mistaken for historical records.
- Living-person privacy and child-safety review passes.
- All assets have documented rights and attribution.
- Danish language review passes.
- Save, export, import and recovery tests pass.
- Offline startup and offline play pass on real devices.
- Keyboard and touch controls pass.
- Accessibility settings are visible and functional.
- No account, public chat, multiplayer or personal-data collection is required.

## 11. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Scope expands before the core loop is fun | Freeze scope to one region and one mystery until V5 |
| Historical evidence is too thin for a compelling plot | Use a fictional mystery; do not overstate uncertain research |
| Canvas becomes difficult to maintain | Benchmark a focused Phaser spike before committing to migration |
| Save loss or incompatible updates | IndexedDB transactions, versioned migrations, export and recovery tests |
| Players miss a critical clue | Journal reminders, multiple clue routes and graduated hints |
| Art production consumes the schedule | Small palette, reusable tiles and a limited animation set |
| Audio excludes some players | Captions and visual equivalents for every essential cue |
| Offline cache is incomplete | Explicit asset inventory and real-device offline test |
| Child privacy risk in future co-op | Keep CORVAX and all public communication out of this milestone |

## 12. Immediate next actions

1. Review and approve this scope before implementation.
2. Select the story anchor through the approved public research process, or explicitly choose a fully fictional premise.
3. Write the mystery solution, clue dependency map and character briefs.
4. Sketch the region and define the visual guide.
5. Build the greybox path in the current prototype.
6. Reassess Canvas versus Phaser using the greybox as the benchmark.
7. Implement the journal distinction and IndexedDB persistence.
8. Polish, test offline on real devices and playtest before expanding scope.

**Working rule:** Finish one small adventure that feels complete. Do not start a content treadmill, multiplayer implementation or broad engine rewrite until this slice proves the experience.


## 13. Art direction: classic archaeological adventure, localized for SPOR

### Creative reference

Use the investigation craft, atmospheric locations, tactile clue handling, readable character silhouettes and warm adventure tone associated with classic point-and-click archaeological adventures such as *Indiana Jones and the Fate of Atlantis* as a mood reference—not as an asset, story, character or interface template.

The result must have its own identity rooted in Danish places and local/family history. Avoid copying protected characters, compositions, dialogue, music, distinctive interface assets or other recognizable expression from the reference.

### Palette and materials

Push the existing soft green and warm-earth prototype toward a sun-warmed, tactile palette:

- Ochre, terracotta, dusty greens, parchment and muted gold for outdoor scenes.
- Deep teal and cooler muted shadows for interiors, archives and shaded spaces.
- Cream paper, ink, worn labels and restrained stamp colours for journal and clue UI.
- Use stronger gold/green contrast for moments of discovery, without making colour the only clue signal.

Create a compact palette with named roles (ground, foliage, stone, wood, paper, ink, highlight, shadow) and document contrast pairs for readable UI.

### Characters

Replace placeholder stick-like figures with chunky, readable pixel characters. Slightly exaggerated proportions and expressive silhouettes are welcome. Props should communicate role and personality at a glance—such as a satchel, notebook, lantern, scarf or practical hat—without turning the protagonist into a generic pulp-action hero.

Prioritize clear idle, walk, jump/fall, inspect and dialogue poses. Keep animation economical and expressive; the player should understand what a character is doing even at small screen sizes.

### Locations and composition

Locations should feel researched, specific and lived-in rather than like generic platforming backdrops. Depending on the selected story anchor, possible visual vocabulary includes a Danish farmstead, coastal path, churchyard, attic archive, old workshop, overgrown gate or village lane. These are examples, not a commitment to use all of them.

Use layered composition: readable foreground details, a traversable midground and a background with strong landmarks. Each screen should have a small number of memorable visual anchors. Environmental details can imply use and history, but must not fabricate historical evidence.

### Tactile clue presentation

Make important objects feel handled and examined. A clue interaction should reveal an illustrated object, document, map fragment or artifact in a dedicated inspection view or journal spread—not only a generic dialogue popup.

The journal should feel like a modern, usable research notebook: cream pages, ink, small sketches, handwritten-style accents used sparingly, clear navigation and stamped evidence labels such as **Observation**, **Kilde** and **Hypotese**. Body text must remain highly legible; decorative type must never carry essential information.

### Tone and adaptation

Keep the balance of serious curiosity, light adventure humour and occasional quiet wonder. Replace pulp violence, exoticism and colonial-adventure framing with local discovery, environmental puzzles, conflicting testimony and careful investigation. Tension may come from an unstable floor, rising water, a locked room or missing information—not graphic violence or slapstick harm.

## 14. Full-viewport play and mobile orientation

### Layout principle

The game surface is the primary experience while playing. On phones and installed PWA sessions it should use the available viewport, with non-essential interface chrome overlaid or collapsed. Desktop may retain a framed presentation where that is more comfortable.

Use the existing **960×540 logical game space** as the initial reference. Preserve its 16:9 aspect ratio; do not distort pixel art to fill a portrait viewport. The canvas should scale to the largest contained size available. In portrait, accept letterboxing around the landscape playfield while adapting menus, journal and settings to portrait dimensions. Evaluate whether a later portrait-specific camera composition is warranted, but do not silently stretch the world.

### Layout requirements

- Use dynamic viewport sizing (including `100dvh` with a safe fallback) and account for device safe-area insets.
- Make the play frame flexible rather than locking the outer container to 16:9.
- Keep the canvas crisp with image smoothing disabled and a consistent logical coordinate system.
- Render HUD and touch controls as overlays so they do not unexpectedly shrink the playable area.
- Keep touch controls reachable and large enough in both orientations; avoid covering clue objects or important action areas.
- In narrow/mobile layouts, move or collapse desktop instructions and footer content.
- In short landscape viewports, reduce overlay padding and control dimensions without making controls difficult to use.
- Handle resize and orientation changes while playing without resetting player state, camera state or progress.
- Respect browser zoom and text scaling. Do not disable user zoom globally; prevent unwanted gestures only on the interactive game surface where appropriate.

### Fullscreen behaviour

Provide a visible fullscreen control where the browser supports the Fullscreen API. Treat fullscreen as an enhancement, not a requirement: iOS Safari and some installed/browser contexts may not permit the same programmatic behaviour. If fullscreen is unavailable or denied, the responsive viewport layout must still work. Reflect the actual fullscreen state in the control and handle exit through browser UI.

Keep the web app manifest's `orientation: any` and `display: standalone` settings unless device testing demonstrates a concrete compatibility issue.

### Orientation test matrix

Test at minimum:

- iPhone Safari portrait and landscape.
- iPhone installed/home-screen experience where available.
- Android Chrome portrait and landscape.
- Android installed PWA in both orientations.
- Desktop browser at standard and narrow window sizes.
- Tablet portrait and landscape.

For every case, verify that the player remains visible, controls are reachable, the journal is readable, safe areas are respected, rotation does not break the game, and no essential content is hidden behind overlays. Test offline after the first successful load as well.

## 15. Updated implementation order

The art and layout direction changes the practical order of work:

1. Approve the story premise and clue map before producing location-specific art.
2. Create the compact palette, pixel-art guide, protagonist silhouette and one representative location screen.
3. Define canvas scaling, full-viewport frame behaviour and overlay layout in a small responsive layout spike.
4. Greybox the complete mystery path using the agreed logical resolution and responsive frame.
5. Build one tactile clue inspection and the two-layer journal treatment.
6. Reassess Canvas versus Phaser against the now-defined art, animation, responsive layout and asset workflow.
7. Complete IndexedDB persistence, offline verification and visible accessibility settings.
8. Produce remaining slice art/audio, playtest on real devices in both orientations, and polish.

**Art-direction rule:** Borrow the feeling of careful investigation and tangible discovery; make the world unmistakably Danish, historically responsible and original to SPOR.

**Responsive rule:** Fill the available device viewport with the game experience, not by stretching the game world. Preserve the logical playfield and adapt overlays and surrounding UI to the device.


## 16. Editorial policy for deceased historical people and sensitive mysteries

The first slice is not required to avoid sensitive historical subjects. Deceased historical people may be portrayed using documented information about their lives and relationships, including illegitimacy, disputed parentage, paternity questions, family conflict and unresolved identity. Sensitivity alone is not a reason to reject a candidate.

The privacy safeguard is directed at living people: do not expose private, identifying or sensitive information about living relatives or other living individuals. Check whether a story about deceased people could indirectly identify or reveal sensitive information about someone living; anonymize, generalize or omit collateral details when necessary. This does not change the approved-source boundary: use only reviewed public material from the tree, never private vault material, DNA/match data, private captures or unreviewed OCR.

### How the slice may use unresolved questions

An unresolved historical question may be the central mystery. The slice should let players investigate surviving documents, places, timelines, testimony and competing interpretations. It should not manufacture certainty for the sake of a tidy ending. The player may reach a well-supported understanding of what is known and why the remaining question cannot yet be answered.

Keep four evidence labels visible in the story design and journal:

- **Dokumenteret:** supported by reviewed sources.
- **Fortolkning:** a reasoned reading of evidence.
- **Uafklaret hypotese:** a plausible but unresolved explanation.
- **Fiktion / rekonstruktion:** invented scenes, dialogue, composites or connective material.

Do not invent archival quotations, records, dates or events. Fictional dialogue and reconstructed scenes are allowed when clearly labelled; they are not historical testimony. Preserve conflicting source accounts and explain their limits rather than silently reconciling them.

### Candidate-story example: Sophus, Else and Wilhelm

The paternity question involving Sophus Petersen, Else Gedde Jensen and Wilhelm Krogh remains eligible for consideration as a first-slice story. The 1930 household context, the 1932 registration or case material if it can be recovered, and later family tradition can be presented as distinct evidence streams. If the surviving evidence does not establish biological paternity, the game must leave that conclusion unresolved. It must not turn family tradition into a proven fact or invent a verdict.

The same editorial approach applies to disputed parentage or identity in the Gedde/Giedde officer material and to other candidates in the research backlog. Difficult subjects can be treated seriously and age-appropriately without sensationalizing the people involved.

### V0 research and story approval gate

For any candidate involving sensitive history, the story brief must:
1. Identify which represented people are deceased and flag any possible living-person collateral exposure.
2. List the reviewed sources for each factual assertion.
3. Separate documented facts, interpretations, hypotheses and fiction.
4. State explicitly which questions remain unresolved and what evidence would be needed to resolve them.
5. Explain how the story handles uncertainty without forcing a definitive answer.
6. Confirm respectful treatment, age suitability and clear journal presentation.

**Working rule:** Historical honesty, not avoidance. Difficult history is eligible; unsupported certainty and exposure of living people's private information are not.

## 17. Concept-board asset inventory and art production

The supplied pixel-art board is adopted as a **visual concept and asset-inventory reference**, not as a finished sprite atlas. It establishes a useful visual direction: warm, aged adventure presentation; dark umber framing; muted gold/ochre; parchment; terracotta; dusty greens; expressive, readable character silhouettes; illustrated places and tactile props.

The board's cells are not guaranteed to be uniform or production-ready. Before use in the game, assets must be separated, cleaned and rebuilt on consistent grids. Do not assume that the displayed figures contain complete walk cycles or that the image can be sliced automatically into valid animation frames.

### Candidate cast from the board and accompanying brief

- Player explorer/researcher: idle, walk, examine/inspect and journal-writing states.
- Claus Gaardsted; Jochum Gaardsted; Sophus Petersen.
- Else Gedde Jensen; Wilhelm Krogh.
- Emil/Eduardo Gedde; Ove Samuel Gedde; Hans Christopher Gedde.
- Christian Gedde; Charlotte von Geidem; Major Knud Giedde.
- Marius “Kongen af Langø”; Laurits Larsen; Kresten.
- Young Fischer (Kimberley); Olaf Gedde (Shanghai).
- Archivist/guide.

These are candidate cast entries. Verify names, spellings, dates, roles and relationships against approved cited research before they become historical assertions in the game. Appearance, clothing, personality and pose are artistic interpretation unless sourced; sprites are not authentic portraits.

### Candidate locations

Bogensholm garden/approach and main farmstead; Nybøl / Paakjær farm; Vosnæsgaard; Møn fortress; Langeland and Langø coast/harbour; St Croix experimental station / plantation and church; Eldorado; Shanghai street and houses; Kimberley diggings; parish archive; officer's study; marked-stone path; transport/hedge; coastal dunes and scrub.

This is a visual backlog, not a requirement to build every location into the slice. Check historical geography, architecture and period details before producing final location art.

### Candidate props and clue objects

Research journal; sealed letter; old map with two routes; marked stone; iron keys; military/chancery letter; baptism record; probate document; silver pocket watch; carpenter's tools; travel satchel; lantern; plant sample; small Dannebrog; Courland-inspired jewellery; rough diamond; ship silhouette; official stamp/seal; family photograph; compass; inkpot and quill.

Documents, maps, seals and photographs must be clearly treated as fictional game props unless they faithfully reproduce a verified source with provenance and permission. Never invent an archival document and imply it is genuine.

### Production-ready sheet requirements

Create separate sheets for (1) characters/animation, (2) environment tiles and location art, (3) interactive objects/inventory, and (4) journal/UI/document illustrations. Define cell dimensions, pixel scale, palette, transparent-background rules, frame order, character baseline/pivot and naming conventions. Keep source art, cleaned master sprites and game exports separate.

Track every asset in a manifest: stable ID, category, dimensions, frame count/order, pivot, source/creator, license/permission, attribution and intended use. Test readability at actual game scale and ensure visual effects do not hide clues or interaction targets.

### Scope for the 30-minute slice

Prioritize only the player character, the characters needed by the selected mystery, one connected region, a small set of landmarks, essential clue/document props, journal visuals and reusable environment tiles. Put the rest of the cast, distant locations and decorative artifacts in the future content backlog. Select the story first; then produce art for what the slice actually needs.

**Art rule:** Use the board to establish a coherent visual language and inventory. Treat it as a starting point for deliberate asset production, not as a batch of ready-to-ship sprites.



## 18. Expanded concept-board ingestion and slice implications

The repository-root image `grok_1796558297779.jpg` has been inspected and added to [the asset inventory](ASSET_INVENTORY.md). It expands the visual backlog with player crouch/climb/lantern/writing poses; Else and Sophus activity/expressions; Peter and Anna Cathrine Petersen; Jørgen Petersen; Edvard Hammer Gedde and Paula Mathilde; Evald Johannes Gaardsted-Jørgensen; Gerda Frederiksen; Axel Erik Holgersen; officer-cadet and Claus gesture studies. It also adds Paakjær farmyard and 1930 kitchen, Nybøl church path, Bogensholm fields/gate, St Croix, Eldorado, Møn fortress, Langeland farm, archive, ship/harbour, Kimberley, night and winter scenes, parallax layers, and new documents/tools/props.

This is a catalogue of candidate visual material, not confirmation of the people’s biographies or a finished asset atlas. Verify names, spellings, relationships, dates, setting details and period clothing against reviewed research. Treat character appearance as artistic interpretation. Distinguish fictional document props from faithful, provenance-backed reproductions; a plausible-looking 1932 paper or 1657 letter must never be passed off as an authentic record. Record creator, license and attribution for every extracted asset.

For the 30-minute slice, use the board to choose only the player animations, 3–5 characters, one region, essential props and a small set of journal illustrations that the approved story needs. Do not expand the slice to include all pictured places or migration/colonial storylines. Build a proper tileset and separate parallax layers from scratch; the location vignettes are not tile maps. See the asset inventory for production breakdown and acceptance checks.



## 13. Review response: make the investigation playable

The current chapter is a research-led investigation, not a fictional adventure. Keep its historical question and the distinction between legal registration, census context, family testimony and biological proof. The village remains explicitly schematic. Do not introduce invented witnesses, documents, quotations, discoveries or a resolved paternity conclusion.

### Chapter sequence

1. **Inspect the dossier.** Collect the three existing source cards, each with a concise “what it says” and “what it cannot establish” explanation.
2. **Assess the evidence.** The player must recognize that a legal registration records an administrative/legal process, a census supplies household context, and family testimony records a family account. None of these, as currently documented, establishes biological paternity.
3. **Choose the archival route.** The player selects county alimentation records as the starting point for the 1919–1970 period, then accounts for the 1 April 1932 administrative transition by checking both Sønderborg Amt and Aabenraa-Sønderborg Amt.
4. **Follow references.** Only after the county records route is checked should the player follow the documented Gråsten police and court leads.
5. **Record the research state.** The journal must say that the next searches are planned, not that a missing case has been found. A negative search result is scoped to the collection, index, dates and terms actually searched.

### Mechanics to prototype

- Replace passive clue collection as the only journal interaction with a compact comparison activity: claims on one axis, source cards on the other, and player-selected classifications (documented / interpretation / hypothesis / not established).
- Make the player distinguish event dates from document/annotation dates where those dates are explicitly present in the dossier.
- Model archive routing as sequential decisions with feedback at each level: archive/administrative jurisdiction, record family, then follow-up institution.
- Preserve a reversible working theory. If the player overstates what a source proves, explain the evidentiary gap and let them revise without losing progress.
- Use concise Danish in short beats. Explain terms such as “alimentationssag” in context rather than stacking administrative vocabulary into a paragraph.

### Controls and interaction regression list

- Jump input is edge-triggered; holding a jump button does not cause automatic repeated jumps on landing.
- A short jump buffer and coyote-time window forgive timing imprecision.
- Jump remains available on ordinary ground near the ladder.
- The ladder has a reachable top exit and bottom exit; it is not a dead end.
- Every interactable object has a proximity cue and a consistent interaction response.
- Keyboard and touch release/cancel/blur paths clear held inputs.
- Gate-choice dialogs cannot be advanced by the general interact key while the answer choices are active.
- Canvas rendering preserves the logical aspect ratio; touch controls respect device safe areas.
- Collision boundaries are tested against the actual level geometry rather than inferred from decorative art.

### Test and release gates

Do not mark this slice complete based only on JavaScript syntax or HTML checks. Record separate results for static checks, browser gameplay, keyboard, touch, save continuity, offline reload and Pages deployment. Keep the offline cache version synchronized whenever a cached runtime file changes.


## 14. Evidence board and chronology: first playable implementation

The journal now includes a first interactive evidence-board pass. Players classify each discovered card, move cards from the loose-clue area onto a separate comparison board by dragging or using the pin button, compare the documented scope of source pairs, and save a revisable working theory. A compact chronology explicitly separates event dates from dates recorded or mentioned in the register.

The first version deliberately labels the three source types as different evidentiary roles rather than claiming they contradict one another. The published summaries do not currently justify a reliable contradiction graph. Do not add red conflict markers, choose a winning parent, or claim a source disproves another unless a reviewed source-level comparison supports that exact relationship.

Remaining acceptance work:
- Browser-test pointer dragging, touch operation, keyboard navigation, focus visibility and screen-reader labels.
- Test save/reload/export/import with both an old v2 save and a new save containing classifications, pins and theory text.
- Confirm the chronology wording and all dates against the pinned public research records.
- Add a reviewed structured source dataset before implementing true contradiction links or quotation-level comparison.
- Keep the player's theory explicitly provisional and editable after every new clue.

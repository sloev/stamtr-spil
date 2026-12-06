# Product & Technical Plan

**Project:** Stamtr-spil  
**Audience:** Danish-speaking players aged 10–16  
**Primary language:** Danish (da-DK)  
**Product:** Offline-first, installable pixel-art adventure PWA  
**Status:** Active prototype; research-first chapter and gameplay-quality work in progress. The static Canvas 2D/PWA implementation in `docs/` is the current delivery baseline; proposed future architecture remains subject to measured validation.

## 1. Product vision

Build a Danish-language 2D pixel-art platform adventure in which players explore a connected world, meet memorable characters, uncover historical mysteries and solve environmental, conversational and logic puzzles.

The experience combines free exploration, classic adventure-game clue gathering and dialogue, platforming, secrets, artifacts and interconnected levels. Real, carefully researched Danish and family history provides the source of people, places, events and story inspiration.

This is a game first, not a genealogy database or school assignment. Historical learning should emerge through play, curiosity and discovery.

## 2. Audience, language and safeguarding

### Target audience
- Core audience: 10–16 years.
- Danish (da-DK) is the default language for UI, dialogue, narration, quests, journals, help and content metadata.
- Use contemporary, accessible Danish. Explain historical vocabulary in context.
- Introduce mechanics progressively: visual clues and short puzzles early; longer clue chains, conflicting testimony and open-ended investigation later.
- Let players choose difficulty and hints rather than locking content by age.
- Provide adjustable text size, readable contrast, subtitles and reduced-motion options.

### Tone
Curious, adventurous, warm, occasionally funny and mysterious without becoming excessively frightening or violent. Characters should have motives, flaws, humour and agency.

### Historical integrity

**Binding editorial rule:** Every historical person, place, event, object, document, clue and substantive story claim must be grounded in research published in `github.com/sloev/tree`. The tree's public Markdown records and approved media are the source of truth. Do not invent historical evidence, events, relationships, quotations, locations or outcomes to fill gameplay gaps. If research is incomplete, the game must preserve that uncertainty. Fictional framing may be used only for clearly labelled game mechanics (for example, an archivist who guides the player) and schematic scenery; it must not be presented as historical fact. A scene inspired by a real place must be labelled as illustrative unless its layout is documented.

Classify every story element:
- documented: supported by cited, reviewed evidence.
- interpretation: a reasoned reading of evidence.
- hypothesis: unresolved research.
- fictional: invented for gameplay or connective storytelling.

Never present a hypothesis as fact. Never invent quotations and attribute them to real historical people. Reconstructed dialogue must be identified as fictional interpretation, not a historical transcript.

### Child safety and privacy
- No public chat, direct messages, user-generated public content or stranger contact in the initial release.
- No real names, exact identifying details or private stories about living relatives.
- Use only the public, curated tree repository. Never ingest tree_private, private vault material, DNA/match data, raw captures or unreviewed OCR.
- Add a game-specific privacy and age-appropriateness review.
- Multiplayer defaults to invite-only / known friends and requires safety review before broader release.
- No behavioural advertising, manipulative streaks, loot boxes or purchases aimed at children.
- Minimize telemetry; offline play needs no personal data collection.

## 3. Core gameplay loop

1. Explore a platforming area and find a person, object, document or unusual place.
2. Talk to characters and inspect objects.
3. Collect clues in a journal.
4. Compare evidence, timelines, maps, relationships or contradictory accounts.
5. Solve a mystery or environmental puzzle.
6. Unlock a route, story chapter, ability, artifact or new location.
7. Record discoveries and optionally inspect real-world historical context.

### Game systems
- 2D platform movement: run, jump, climb, swim or other abilities where appropriate.
- Connected regions with secrets, shortcuts and optional paths.
- NPC dialogue with choices and stateful quest outcomes.
- Inventory and artifact inspection.
- Journal, clue board, timeline and map.
- Environmental, logic, cipher/letter and dialogue-deduction puzzles.
- Optional graduated hints; essential progress must not depend on pixel-perfect guessing.
- Accessibility options for controls, puzzle hints, text and movement.

## 4. Technical architecture

### Proposed stack
Validate in a short prototype:
- TypeScript.
- Vite for development and production bundling.
- Phaser 3 for the 2D game runtime and input/rendering.
- PWA service worker and Web App Manifest for installability and offline app shell.
- IndexedDB for structured saves, settings, installed content packs and asset metadata.
- LocalStorage only for small preferences or boot flags, not as the primary save database.
- File System Access API where supported, with download/upload fallback for save files.
- Web Workers for larger parsing, hashing or content validation tasks where useful.
- CORVAX as an optional networking adapter, isolated behind a multiplayer interface.

Keep game logic, rendering, content, persistence, updates and networking separate. The game must boot and remain playable if CORVAX, the update server or internet is unavailable.

### Suggested repository layout
    public/
      icons/
      base-content/
      manifest.webmanifest
    src/
      app/
      game/
        scenes/
        entities/
        systems/
        input/
      content/
        schema/
        loader/
        validation/
        registry/
      save/
        database/
        migrations/
        export/
        import/
      updates/
        manifest/
        verify/
        install/
        rollback/
      multiplayer/
        adapter/
        corvax/
      ui/
        menus/
        journal/
        inventory/
        dialogue/
    content-packs/
      starter/
    tools/
      tree-adapter/
      pack-builder/
      validators/
    tests/
    docs/

## 5. Offline-first PWA and local saves

The installed application should:
- Load and start without a network connection after first installation.
- Cache the application shell, engine, fonts, essential audio and base content.
- Keep the base game playable when update checks fail.
- Store progress locally and write saves transactionally.
- Never require an account or online authentication for single-player.
- Display offline/online state without interrupting play.

Use a service worker to cache versioned static assets and a separate content-pack manager for extensions. Do not silently replace the currently running game in the middle of a session.

### Save design
IndexedDB stores:
- Player profile and settings.
- World and quest flags.
- Inventory and discovered clues.
- Character relationships and dialogue choices.
- Installed pack IDs and versions.
- Save metadata and migration version.

Save files should be portable, versioned JSON packages, optionally compressed:
- Export manually to a file.
- Import with schema validation and a clear overwrite/restore choice.
- Keep at least one recoverable previous save.
- Validate checksums and reject malformed files.
- Never include private genealogy data in player saves.

Use autosaves at safe checkpoints and after meaningful progress. Browser storage can be cleared, so encourage periodic file export and provide clear backup guidance.

## 6. Responsive controls and devices

### Desktop
- Keyboard controls (WASD/arrows, jump, interact).
- Optional gamepad support.
- Mouse for menus, maps and journal.

### Mobile and tablet
- Touch controls with configurable positions and sizes.
- Responsive landscape gameplay, with a deliberate portrait-friendly menu/journal experience.
- Respect safe areas and device rotation.
- Avoid requiring simultaneous complex multi-finger gestures.
- Support tablets with touch and keyboard.

Use a logical game resolution and pixel-perfect scaling where possible. Preserve crisp pixel art while adapting UI to screen size. Test real devices, not just browser emulation.

## 7. Tree-to-game content pipeline

The tree repository remains the editorial source of truth; the game consumes a separate, sanitized and versioned publication format.

### Source repository contract
Read only approved public material from sloev/tree:
- content/people/<id>.md
- content/claims/<id>.md
- content/sources/<id>.md
- content/places/<id>.md
- content/media/<id>.md
- content/unions/<id>.md
- Relevant approved enrichment and migration data.

The tree repository explicitly treats Markdown and approved media as its editable source of truth. Do not consume generated JSON/site output as authoritative research.

Respect its publication boundary: the public repository is already a curated publication layer. Never ingest private captures, OCR drafts, private vault material, DNA/match data or identifying details about living people. Add an additional game-specific privacy and age-appropriateness review.

### Pipeline stages

1. **Detect:** scheduled job and/or webhook notices new or changed public tree content.
2. **Fetch:** pin a specific tree commit SHA and retrieve only approved source paths.
3. **Parse:** parse Markdown front matter and body using the tree's actual schema; preserve stable IDs and references.
4. **Normalize:** map source records to a stable intermediate model for people, places, periods, events, claims, sources and media.
5. **Privacy filter:** exclude living people and identifying details, private material and any record failing the game's stricter child-safety policy.
6. **Evidence review:** retain validation and claim status; distinguish evidence from interpretation and hypothesis. Low-confidence research can inspire clearly fictional stories, but must not be presented as fact.
7. **Story design:** human editorial process turns approved historical material into a story brief, characters, scenes, dialogue, quests and puzzle concepts.
8. **Game authoring:** create and review art, maps, scripts, localization and gameplay definitions.
9. **Validate:** schema, references, asset licensing, accessibility, age suitability, historical citations, gameplay completion and pack compatibility.
10. **Build:** create a deterministic, versioned content pack and manifest.
11. **Release:** publish a signed/verified manifest and immutable pack artifacts.
12. **Install:** clients discover updates, download in the background, verify, stage and activate at a safe checkpoint.
13. **Monitor:** aggregate privacy-safe release health and error counts; support rollback.

Automation can detect, parse, prepare drafts, validate schemas and build packages. It must not autonomously invent historical facts or turn a new genealogy record directly into a published story. Human editorial review is required for historical accuracy, child suitability, privacy, rights and story quality.

### Content mapping

| Tree material | Game content |
|---|---|
| People | Historical character inspiration / NPC profiles |
| Places | Regions, settlements, buildings and level references |
| Claims | Mystery leads, clue facts and evidence states |
| Sources | Journal citations and evidence cards |
| Unions / relationships | Family connections and relationship puzzles |
| Media | Approved textures, portraits, document props and illustrations |
| Migration events | Travel stories, maps and historically grounded routes |

Do not copy an entire genealogy database into the game. Select story-worthy material and include only the minimum safe information needed for the experience.

### Game content pack model
Each pack should contain:
- pack_id, version, min_game_version and release_date.
- source_tree_commit and source record IDs.
- locale da-DK and age/content notes.
- historical basis and evidence classifications.
- characters, locations, quests, dialogue, puzzles and items.
- assets with hashes, dimensions, licenses and attribution.
- dependency declarations and compatibility information.

Use stable IDs, not display names, as references. Keep historical source citations accessible in a player-facing journal in age-appropriate Danish.

## 8. Content release strategy

### Initial content creation
Build a substantial coherent first adventure before moving to the slower ongoing research cadence.

Proposed launch target:
- One introductory region and 3–5 connected explorable areas.
- 8–12 memorable characters, mostly fictionalized composites or safely historical figures.
- 3 major mystery arcs and several optional discoveries.
- 15–25 puzzles with varied mechanics.
- Journal, clue board, inventory and map.
- A complete story arc with a satisfying ending and optional secrets.
- Initial target of 3–5 hours of play, subject to playtesting.

These are planning targets, not promises. Prioritize a polished vertical slice before scaling asset production.

### Ongoing cadence
- Monthly minimum: one meaningful, reviewed content pack.
- Weekly ambition: small discoveries, side quests, artifacts, dialogue or quality improvements when research and review support it.
- Larger story chapters can arrive less frequently.

Never force a release to meet a calendar date. If evidence, privacy, licensing or playtesting is incomplete, delay it.

### Editorial production rhythm
- Continuously monitor changes in the public tree repository.
- Maintain a backlog of candidate stories and source records.
- Batch candidates into weekly story-design sessions.
- Build and playtest packs in a staging channel.
- Publish a monthly stable pack, with smaller weekly packs when ready.
- Include an in-game Danish "Nyt i eventyret" section describing additions.

## 9. Extension packs and automatic updates

Separate the stable game engine from versioned content packs.

### Update manifest
Include:
- Game compatibility range.
- Pack ID and version.
- Pack dependencies.
- Artifact URL and byte size.
- Cryptographic hash.
- Signature or trusted release verification metadata.
- Danish release notes.
- Source tree commit and editorial release ID.

### Client update flow
1. Check for updates when online, without blocking startup.
2. Show what is new and approximate download size.
3. Download to temporary storage.
4. Verify signature/hash and schema.
5. Check compatibility and dependencies.
6. Stage installation without replacing active content.
7. Activate at title screen or safe checkpoint.
8. Retain the previous pack until the new one loads successfully.
9. Roll back on validation or runtime failure.

No update may delete, reset or silently migrate a player's save. Database migrations must be versioned, tested and recoverable.

Start with static hosting and immutable release assets. GitHub Releases or a static content host can distribute packs; gameplay must not depend on GitHub being reachable.

## 10. CORVAX multiplayer

CORVAX is a promising optional peer-to-peer layer. Its repository describes key-based peer discovery, topics, WebRTC DataChannels and browser support.

Keep CORVAX behind a transport adapter so networking can change without rewriting gameplay.

### Suggested rollout
- Phase 1: single-player only; local saves and offline play complete.
- Phase 2: invite-based co-op prototype, shared exploration and puzzle progress, clear host/guest responsibilities, reconnect and safe exit.
- Phase 3: small private groups and shared discoveries/cooperative puzzles.

### Safeguards
- Treat all peer messages as untrusted input.
- Validate message schemas, sizes, rates and state transitions.
- Never trust another peer to award arbitrary inventory or progress.
- Decide authoritative ownership of puzzle and quest state.
- Handle disconnects, duplicate messages and stale sessions.
- Do not send genealogy records or player personal data over the network.
- Explain that peer-to-peer connections can expose network metadata such as IP addresses.
- CORVAX discovery/connectivity may require internet or reachable peers; multiplayer is not promised to work offline.

For a child audience, avoid open discovery and stranger chat. Invite-only sessions, limited preset communication (or no chat), safety design and a clear exit path should precede public multiplayer.

## 11. Accessibility and quality

- Adjustable text size and contrast.
- Remappable controls and touch control layout.
- Optional puzzle hints and journal reminders.
- Avoid time pressure in essential puzzles.
- Multiple ways to understand important clues.
- Captions for audio cues and subtitles for dialogue.
- Reduced motion and audio controls.
- Avoid colour-only puzzle clues.
- Playtest with Danish players from both ends of the age range.
- Test keyboard, touch, gamepad, low-end mobile devices and offline reloads.

## 12. Milestones

### M0 — Repository and product foundation
- Establish project structure, license decision and contribution conventions.
- Add plan, architecture, privacy and content-pipeline documents.
- Confirm stack through a small technical spike.
- Set up lint, type-check, tests and build CI.

### M1 — Playable platforming prototype
- Responsive Phaser scene.
- Movement, jumping, collision, camera and one small level.
- Keyboard, touch and gamepad basics.
- Installable PWA shell and offline reload.
- Prove pixel rendering on phone, tablet and desktop.

### M2 — Adventure systems
- NPC dialogue, inventory, journal, clues and quest state.
- One complete mystery with multiple clues and a satisfying solution.
- IndexedDB saves, autosave, export and import.
- Danish UI and accessibility options.

### M3 — Tree adapter and first content pack
- Parse a pinned public tree commit.
- Create normalized records and privacy filters.
- Build a reviewed story pack with citations and provenance.
- Validate pack schema and compatibility.
- Display historical context clearly in the journal.

### M4 — Vertical slice
- A polished, self-contained 30–60 minute adventure.
- Art, sound, story, platforming and puzzles integrated.
- Offline installation and save recovery tested.
- Playtest with target age groups and revise.

### M5 — Launch foundation
- Expand to the planned initial adventure.
- Stable content pack updater, signature/hash validation and rollback.
- Device/browser test matrix.
- Privacy, licensing, accessibility and historical review.

### M6 — Co-op experiment
- CORVAX adapter and invite-only prototype.
- Session lifecycle, synchronization and disconnect tests.
- Child safety review before enabling it for real players.

### M7 — Ongoing content operation
- Automated tree change detection and pack build.
- Editorial backlog and release calendar.
- Weekly small-pack option and monthly stable release.
- Release notes, compatibility and rollback process.

## 13. Testing and release gates

Every release must pass:
- Unit tests for game systems, save migrations and content schemas.
- Content reference and asset integrity checks.
- Privacy and living-person exclusion checks.
- Historical provenance and classification review.
- Danish proofreading and age-appropriateness review.
- Puzzle completion and soft-lock checks.
- Desktop, mobile and tablet responsive tests.
- Offline startup, offline play and offline save/restore tests.
- Update interruption, corrupt pack and rollback tests.
- Multiplayer security tests before any multiplayer release.

## 14. Decisions to settle early

1. Is the first story primarily about one branch/family, one historical location, or a fictional adventure connecting several documented family stories?
2. Should the player character be fictional and customizable rather than a real family member?
3. Should the world be a connected open map or a set of regions unlocked through exploration?
4. Is multiplayer a shared co-op adventure, or should it also support competitive mini-games? Start with co-op if uncertain.
5. Which historical period and geographic area provide the strongest, safest, most visually interesting first chapter?

## 15. Definition of a successful first release

A young Danish player can install the game, start without an account, explore a beautiful pixel-art world, meet interesting characters, solve a properly designed historical mystery, save progress locally, close the browser, return offline and continue where they left off.

The game remains enjoyable even if the genealogy repository, update service and CORVAX network are unavailable.


## Første implementerede prototype (2026-12)

Den første spilbare prøve er lagt direkte i `docs/` og serveres statisk fra GitHub Pages (`main` / `docs`). Den bruger Canvas 2D uden build-trin for at holde publicering og offline-cache enkel. Den er et teknisk gameplay-skelet, ikke den endelige enginebeslutning; før større indholdsproduktion skal vi måle touch/input, animation, kollisionssystem og asset-workflow og derefter beslutte, om vi bliver på Canvas eller flytter til Phaser.

Implementeret: dansk intro, pixel-art scene tegnet i kode, gå/hop, touch-knapper, guide-dialog, tre kildekort baseret på offentlige forskningsspor i `sloev/tree`, kildekritisk konklusionsspørgsmål, arkivstrategi-spørgsmål, journal, localStorage-save, JSON-import/-eksport, PWA-manifest og service worker. Scenens geometri er skematisk illustration; historiske oplysninger skal være sporbare til godkendte tree-poster. CORVAX og multiplayer er ikke implementeret.

GitHub Pages skal være sat til **Deploy from a branch → main → /docs** i repository Settings → Pages. `docs/.nojekyll` er medtaget.


## Næste milepæl: 30-minutters vertical slice

Den konkrete afgrænsning, faser, leverancer, testkriterier og release gates for den næste milepæl ligger i [Vertical Slice Plan](VERTICAL_SLICE_PLAN.md). Den plan er den operationelle prioritet før større indholdsproduktion, engine-migrering, automatiske indholdspakker eller CORVAX.


## 16. Historical people, sensitive history and unresolved family questions

### Editorial principle

SPOR may portray deceased historical people using relevant, documented information about their lives, relationships and circumstances. This includes subjects that may be sensitive or uncomfortable today, such as illegitimacy, disputed parentage, paternity proceedings, family conflict, social stigma, migration, poverty, illness and contested identity. The fact that a subject is sensitive is not, by itself, a reason to exclude it from the game.

The privacy boundary is primarily about living people. Do not expose private, identifying or sensitive information about living relatives or other living individuals. When a historical story could indirectly identify or reveal sensitive information about a living person, assess that collateral risk and anonymize, generalize or omit the relevant detail where needed. Continue to use only approved public tree material; this policy does not authorize use of private vaults, DNA/match data, private captures or unreviewed research.

### Evidence and uncertainty

- A documented fact may be presented as fact, with a traceable source.
- A disputed or incomplete relationship may be part of the central mystery. Show what the records establish, what they do not establish, and which interpretations remain possible.
- Do not turn an unresolved hypothesis into a definitive answer merely to provide a neat ending. A satisfying story can resolve what the player can know while leaving the historical question honestly open.
- Distinguish source evidence, later testimony, family tradition, scholarly interpretation and game invention. Preserve contradictory records rather than silently reconciling them.
- Never fabricate a source, archival quotation, document, date or historical event. If a document or scene is reconstructed for gameplay, label it as a reconstruction or fiction.
- Fictional dialogue and connective scenes are allowed, including for historical characters, but must not be presented as verbatim historical speech or as evidence.

### Storytelling approach

Sensitive historical material should be handled seriously and without sensationalism. Give historical people agency and context; avoid reducing someone to a scandal, a disputed parentage claim or a plot device. Let players investigate documents, places, timelines, testimony and competing interpretations. The journal should make the evidence trail understandable in age-appropriate Danish without hiding difficult facts solely because they are uncomfortable.

The historical/fictional distinction remains explicit throughout the game:
- **Dokumenteret:** supported by reviewed sources.
- **Fortolkning:** a reasoned reading of the available evidence.
- **Uafklaret hypotese:** a plausible but unresolved explanation.
- **Fiktion / rekonstruktion:** invented material used to make the playable story work.

### Example application to candidate material

The Sophus Petersen–Else Gedde Jensen–Wilhelm Krogh paternity question may be considered as a story candidate. It must be researched from the available records and presented as unresolved if the evidence does not establish the answer. The game may let players compare the 1930 household context, the 1932 registration or case material if recovered, and later family tradition, while clearly distinguishing each source and its limits. It must not invent a verdict or imply that a family tradition is proven fact.

The same standard applies to disputed identities and parentage in the Gedde/Giedde material, and to other candidate stories in the research backlog. A mystery can be compelling because the surviving evidence is incomplete.

### Review checklist

Before approving a story involving sensitive historical matters, confirm:
1. The people represented are deceased, or any living-person material has been safely excluded or anonymized.
2. Every factual assertion has a traceable, reviewed source.
3. Disputed claims and gaps are visibly labelled; no unsupported conclusion is implied.
4. Reconstructions, composites and invented dialogue are identified as fiction.
5. The treatment is proportionate, respectful and suitable for the target age range without falsifying the history.
6. The player-facing journal explains the evidence and uncertainty in clear Danish.

**Rule:** Do not avoid difficult history simply because it is sensitive. Tell it accurately, distinguish evidence from interpretation and fiction, and protect living people.

## 17. Visual asset concept board and sprite production plan

The supplied **“Karakterer / Steder & Omgivelser / Genstande & Rekvisitter”** image is an art-direction and asset-inventory reference for SPOR. It demonstrates the agreed warm, aged, Danish adventure aesthetic: dark umber framing, muted gold/ochre lettering, parchment, terracotta, dusty greens and warm highlights. Treat it as a concept board, not as a production-ready sprite atlas. Its panels are not guaranteed to have uniform cell dimensions, transparent backgrounds, consistent pivots or complete animation frames; do not slice it directly into game assets without inspection and cleanup.

### Character inventory

Use the supplied board and accompanying list as a candidate cast/visual brief:
- Player explorer/researcher: idle, walk, examine/inspect and write in journal.
- Claus Gaardsted; Jochum Gaardsted; Sophus Petersen.
- Else Gedde Jensen; Wilhelm Krogh.
- Emil/Eduardo Gedde; Ove Samuel Gedde; Hans Christopher Gedde.
- Christian Gedde; Charlotte von Geidem; Major Knud Giedde.
- Marius “Kongen af Langø”; Laurits Larsen; Kresten.
- Young Fischer (Kimberley); Olaf Gedde (Shanghai).
- Archivist/guide as a helper role.

The names, dates, roles, spellings and historical relationships are research labels, not verified by the concept image. Confirm each against approved, cited tree material before presenting it as historical fact. Visual appearance, clothing, pose, personality and animation are artistic interpretation unless supported by evidence; do not imply that a portrait is an authentic likeness.

### Location and environment inventory

Candidate visual vignettes from the board:
- Bogensholm: garden/approach and main farmstead.
- Nybøl / Paakjær farm; Vosnæsgaard.
- Møn fortress.
- Langeland and Langø: coast, harbour and countryside.
- St Croix experimental station / plantation and church; Eldorado.
- Shanghai (historic urban street / houses).
- Kimberley diggings.
- Parish archive interior; officer's study/interior.
- Marked-stone path, transport/hedge, coastal dunes and scrub.

These are a visual backlog, not a commitment to include every place in the first adventure. Historical names, period, architecture and geography must be checked against sources before detailed environment production.

### Artifact and prop inventory

Candidate reusable props:
- Research journal, sealed/old letter, map with two routes, marked stone.
- Iron key ring, military/chancery letter, baptism record, probate document.
- Silver pocket watch, compass, inkpot and quill.
- Carpenter's tools, travel satchel, lantern.
- Plant sample / experimental planting, small Dannebrog.
- Courland-inspired jewellery (only if the research supports its relevance; otherwise label as fictional visual shorthand).
- Rough diamond, ship silhouette, official stamp/seal and framed family photograph.

Treat every document, seal, map and photograph as a designed game prop unless it reproduces a verified source with permission and provenance. Do not fabricate a document and present it as an archival original.

### Asset production standards

For production, split the concept into separate sheets by asset class rather than one crowded board:
1. Characters and animation.
2. Environment tiles, architecture and location vignettes.
3. Interactive objects and inventory props.
4. UI/journal/document illustrations.

Each production sheet should use a documented grid, fixed cell dimensions, transparent background where appropriate, consistent pixel scale, palette and lighting, named asset IDs, and clear margins. Character animation strips need explicit frame order and a consistent feet/baseline pivot. Specify idle, walk, inspect/interact and journal-writing states separately; do not infer missing frames from a static pose. Keep source art, cleaned sprites and game exports separate.

Maintain an asset manifest with ID, category, dimensions, frame count/order, pivot, palette, source/creator, license/permission, attribution and intended use. Verify that every asset is legible at the actual in-game scale and does not obscure clue interactions.

### First-slice prioritization

Do not build the entire catalogue before the story is selected. For the 30-minute slice, commission only:
- One player character with the minimum readable movement and interaction states.
- The small set of characters required by the chosen mystery.
- One cohesive region with a few connected sub-areas and a small number of landmarks.
- The journal, a small set of essential documents/clues, and reusable interaction props.
- A limited environment tile set and essential UI icons.

Add other historical characters, distant locations and decorative artifacts to the later content backlog. This keeps art production aligned with the approved story and avoids creating assets for content that may not ship.



## 18. Expanded art-reference ingestion

The expanded concept board `grok_1796558297779.jpg` has been inspected and catalogued in [the asset inventory](ASSET_INVENTORY.md). It adds character states and supporting historical figures, Paakjær/Nybøl/Bogensholm and international location vignettes, seasonal/night/parallax studies, and a larger set of document and investigation props.

Treat the image as a visual reference only—not a production-ready atlas, verified portrait set, historical source or license grant. Extract and rebuild individual assets on consistent grids, verify historical details and rights, and record provenance in the asset manifest. Use separate character, animation, tileset, backdrop, prop and journal/document deliverables. The first slice should commission only the assets required by its approved story and mechanics.



## 14. Review-informed product priorities (December 2026)

The first external gameplay review identified a mismatch between the product promise and the current prototype: source criticism is explained in prose more often than it is performed by the player. This section supersedes any implied priority to expand the village or add collectible volume before the core investigation loop works.

### Priority order

1. **Control correctness and feedback.** Resolve input edge cases, jump buffering/coyote time, ladder entry and exit, interaction affordances, responsive scaling and touch safe areas. Add collision only where the current level geometry requires it. Do not describe a control as fixed until it has been exercised in a browser on keyboard and touch.
2. **Player-operated evidence comparison.** The journal must let players compare claims against individual sources, not merely read three isolated cards. Use explicit classifications: documented, interpretation, hypothesis and not established. Make contradictions and unsupported inferences visible.
3. **Chronology as two separate tasks.** Where supported by the source dossier, distinguish the date an event occurred from the date a document was created or annotated. Do not invent dates to fill an empty timeline.
4. **Archival routing.** Turn archive → record group/series → journal/register/case file into a staged choice with explanatory feedback. For the 1932 administrative transition, the research route must check both Sønderborg Amt and Aabenraa-Sønderborg Amt before following the Gråsten police and court leads. An empty result means “not located in this search,” never “the event did not happen.”
5. **Revision without punishment.** Let players test a tempting but unsupported conclusion, explain exactly which source does not support it, and allow revision. Avoid arbitrary lives, timers or irreversible failure.
6. **Only then expand content and environments.** A compact, replayable research sequence is more valuable than more schematic scenery or collectible cards.

### Evidence and archival integrity

- Legal registration is evidence of an administrative/legal act and its recorded content; it is not biological proof by itself.
- Family testimony is important evidence of what a family reported or remembered; do not silently upgrade it to independently verified biological fact.
- Census entries provide dated household and residence context; they do not establish biological parentage unless the source explicitly and appropriately does so.
- Keep source transcription, researcher interpretation and game feedback distinct.
- Every player-facing historical statement must resolve to a reviewed public source record in `sloev/tree` at a pinned commit.
- Preserve the unresolved status of Lorenz’ biological paternity unless new, reviewed evidence changes it. The game must never imply that the missing 1932 case file has been found.

### Vertical-slice acceptance gates

- A player can complete the evidence assessment and archival-route challenge without relying on a guessable two-option quiz alone.
- The journal exposes the source behind every historical statement and labels the evidentiary limit.
- The player can distinguish event date from document date when the dossier supports both.
- A wrong route returns a plausible, clearly scoped empty-search explanation and a hint to reconsider the archive transition.
- No required puzzle depends on colour alone, pixel-perfect movement, a live network connection or an unverified historical discovery.
- Keyboard, touch, resize, reload, save/export/import and offline paths are checked before calling the slice ready.

### Change discipline

Treat review findings as test hypotheses, not unquestionable facts about the latest build. Re-check each reported defect against the current commit before editing. Keep fixes narrow, add regression checks where practical, and report separately what was statically checked, browser-tested, device-tested and deployed.


## 15. Evidence-board implementation checkpoint (December 2026)

The current Canvas prototype now has a first player-operated investigation board:
- Every discovered source can be classified as documented, interpretation, hypothesis or not established by that source.
- Players move source cards from a loose-clue area to a separate comparison board using drag-and-drop or an accessible pin/unpin button.
- Comparison text explains the different evidentiary roles of the register, census and family account. It explicitly does not manufacture a contradiction where the reviewed summaries do not establish one.
- A free-text working theory is saved locally and can be revised.
- A chronology separates the 1930 census date, Lorenz' birth date and the later 1932 dates mentioned in the register note, identifying whether each is an event date, a source date or a date reported by a note.

This is a first interaction prototype, not yet a full visual node board: there is no arbitrary spatial arrangement, connecting lines, contradiction-detection engine or source-level quotation viewer. Those require a reviewed structured evidence dataset and further usability testing. The board remains limited to the three existing public research summaries. It must not be used to infer that a primary document has been independently inspected when only a published summary is available.

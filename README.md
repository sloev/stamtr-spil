# Stamtr-spil

An offline-first, installable Danish-language pixel-art adventure game for players aged 10–16 built from carefully curated historical and genealogical research in [sloev/tree](https://github.com/sloev/tree).

The game combines free exploration and platforming with character-led stories, historical mysteries, artifacts and multi-step puzzles. Its world is inspired by the spirit of classic exploration adventures, while its people, places and historical claims are grounded in documented research.

## Audience and language

Designed for Danish-speaking players aged 10–16. Danish (da-DK) is the default language for the interface, dialogue, quests, journal and historical explanations. The tone is curious, funny and adventurous; history is discovered through play rather than presented as homework.

## Project status

**Playable prototype.** The first single-player vertical slice is live in `docs/` and works offline on mobile, tablet and desktop. The current build includes player movement and animation, investigation and journal systems, local save import/export, the outdoor grass atlas, and the first explorable village environment. Multiplayer is optional and must never be required to play or save.

See [the product and technical plan](docs/PLAN.md) for the architecture, milestones, content pipeline, release cadence and acceptance criteria. Play the [SPOR prototype](https://sloev.github.io/stamtr-spil/) or read the [game setup and controls](docs/README.md). The [asset inventory](docs/ASSET_INVENTORY.md) records the ingested concept boards and art-production requirements. The [processed art library](docs/assets/processed/) contains first-pass transparent PNG extractions, contact sheets and a source-coordinate manifest; the repeatable processor is in [tools/process_art.py](tools/process_art.py).

## Related projects

- **[tree](https://github.com/sloev/tree):** public, curated genealogy and historical research; the source of truth for published facts and provenance.
- **[CORVAX](https://github.com/sloev/CORVAX):** optional peer discovery and peer-to-peer networking for co-op, multiplayer and content exchange.

## Guiding principles

1. Offline-first: the installed game remains playable without a network connection.
2. Research-first: facts, interpretations, hypotheses and fictional connective material are clearly distinguished.
3. Privacy by design: consume only the public, curated tree publication; never ingest private research, living-person identifiers, DNA/match data, private vault material, raw captures or unreviewed OCR.
4. Content as data: stories, quests, maps, dialogue and puzzles ship as versioned extension packs, independently of the game engine.
5. Local ownership: saves live on the device and can be exported to and restored from a file.
6. Progressive enhancement: CORVAX multiplayer is an optional layer over a complete local single-player game.
7. Safe updates: signed/verified manifests, staged installation, compatibility checks and rollback protect the base game and player saves.

## Development

The implementation stack and commands will be finalized in the first engineering milestone. The proposed baseline is TypeScript, Vite, Phaser and a standards-based PWA with IndexedDB-backed saves and content storage.

## License

To be decided before public distribution. Game code, original art, third-party assets and historical source material may have different rights and attribution requirements.


## Spillet

Den aktuelle browserprototype ligger i [docs/](docs/) og er designet til GitHub Pages fra `main` / `docs`:

**https://sloev.github.io/stamtr-spil/**

Se [spillets README](docs/README.md) for kontroller, offline-brug og lokal test. Aktivér Pages under **Settings → Pages → Deploy from a branch → main → /docs**, hvis det ikke allerede er slået til.

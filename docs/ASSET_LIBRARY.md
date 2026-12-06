# SPOR — game asset library

This page is the runtime-facing index for the first processed concept-board assets.

## Processing status

- Source boards remain unchanged in the repository root.
- `docs/assets/processed/manifest.json` is the authoritative machine-readable list of extracted regions and source coordinates.
- PNG crops are conservative automated extractions. They are review candidates, not approved final art; inspect edges, scale, silhouettes and accidental merges/splits before shipping them as finished production assets.
- The outdoor sheet remains an intact atlas. Its connected terrain edges must be sliced deliberately rather than by connected-component guesses.
- Historical-looking people, documents, seals and objects are visual interpretations unless separately supported by verified, rights-cleared sources.

## Runtime integration

| Asset | Runtime path | Use | Status |
|---|---|---|---|
| Player poses 001 and 005–010 | `assets/processed/player/player_*.png` | Idle and walking animation | Integrated; 6-frame walk loop, horizontal flip for left movement |
| Outdoor atlas grass tile | `assets/processed/outdoor_tiles/outdoor_tiles_atlas.png` | Repeating ground-surface texture | Integrated via runtime atlas crop |
| Procedural village scenery | `game.js` drawing primitives | Houses, roofs, windows, doors, pond, fences, stone boundary, trees and flower beds | Integrated as first village environment |
| Wooden ladder and upper landing | `game.js` world geometry | Climbable route to raised storehouse platform | Integrated; use Up/Space to climb and Down to descend while aligned
| Interior props | `assets/processed/interior_props/` | Future interiors | Review required |
| Investigation props | `assets/processed/investigation_props/` | Future clues and inventory | Review required |
| Journal/UI | `assets/processed/journal_ui/` | Future interface illustrations | Review required |
| Historical characters | `assets/processed/historical_characters/` | Future story characters | Identity and period research required |

The service worker precaches the idle pose, six walking frames and outdoor atlas. The prototype samples the first grass tile from the atlas for its ground edge; the rest of the atlas still needs deliberate slicing; current village buildings, pond, fences and vegetation are drawn as lightweight runtime pixel shapes while art review continues. Other crops are fetched and cached on demand when later integrated; the whole library is intentionally not forced into the initial offline download.

## Review sheets

- [Player contact sheet](assets/processed/player/contact-sheet.jpg)
- [Interior props contact sheet](assets/processed/interior_props/contact-sheet.jpg)
- [Investigation props contact sheet](assets/processed/investigation_props/contact-sheet.jpg)
- [Journal/UI contact sheet](assets/processed/journal_ui/contact-sheet.jpg)
- [Historical characters contact sheet](assets/processed/historical_characters/contact-sheet.jpg)
- [Outdoor atlas preview](assets/processed/outdoor_tiles-full-transparent-preview.png)
- [Full manifest](assets/processed/manifest.json)

## Integration rules

1. Preserve each manifest ID and source bounding box when renaming or grouping assets.
2. Do not infer animation order from proximity alone. Create explicit named animation definitions after visual review.
3. Keep sprite baselines and pivots consistent; test at the actual game scale.
4. Keep collision geometry independent of transparent image bounds.
5. Keep original boards, extracted masters and optimized runtime exports separate.
6. Record creator, permission/license, attribution and historical provenance before public distribution.

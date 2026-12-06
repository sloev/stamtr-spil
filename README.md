# SPOR

SPOR is an offline-first, Danish-language pixel-art adventure for players aged 10–16. Play as **Johannes, a living descendant**, and step into the places, lives and stories of the family who came before him.

Explore atmospheric farms, villages, roads, houses and landscapes. Meet memorable characters, uncover hidden places, solve playful environmental puzzles and follow mysteries through a world inspired by real family history. The goal is to make the past feel like somewhere you can visit—not a lesson you have to complete.

## The experience

- **Adventure first:** exploration, platforming, secrets, satisfying discoveries and story-led progression.
- **A world with a sense of place:** detailed Danish environments, expressive pixel art, weather, lighting and sound.
- **People who feel alive:** ancestors and historically inspired characters with distinct presence, humour and everyday lives.
- **Johannes at the centre:** a living descendant whose connection to the past drives the adventure.
- **History handled honestly:** research grounds the world and story. Uncertain details stay uncertain; invented scenes and dialogue are treated as fiction, never as historical testimony.

The game is designed for Danish-speaking players aged 10–16. Danish (da-DK) is the default language for the interface, dialogue, quests and journal.

## Project status

**Direction reset in progress.** The existing browser prototype is an earlier, schematic Nybøl/Lorenz investigation and does not yet represent the intended Johannes-led adventure. The next vertical slice will replace the research-task loop with a small, atmospheric adventure chapter. The current build is still available at [SPOR prototype](https://sloev.github.io/stamtr-spil/); see [the current build notes](docs/README.md) for its limitations.

See [the product and technical plan](docs/PLAN.md) and [the adventure vertical-slice plan](docs/VERTICAL_SLICE_PLAN.md) for the new direction, priorities and acceptance criteria. The [asset inventory](docs/ASSET_INVENTORY.md) records concept material and production requirements.

## Related projects

- **[tree](https://github.com/sloev/tree):** curated genealogy and historical research used as an editorial source for the game's historical grounding.
- **[CORVAX](https://github.com/sloev/CORVAX):** a possible future optional networking layer. Multiplayer is not part of the current slice.

## Guiding principles

1. **Adventure before explanation:** the player should want to explore, meet people and see what lies beyond the next path.
2. **Place and atmosphere matter:** locations should feel specific, beautiful, lived-in and worth exploring.
3. **Johannes is the protagonist:** he is a living descendant encountering his family's past.
4. **Historical integrity:** documented facts, interpretations and unknowns are kept distinct in production. Fictional dialogue and connective scenes are never passed off as fact.
5. **Privacy by design:** use only reviewed public research; do not expose private information about living people.
6. **Offline-first and player-owned saves:** single-player remains playable offline and progress belongs to the player.
7. **Content as story:** research informs authored characters, places and adventures; it is not turned into classification homework.

## Development

The current delivery baseline is a static Canvas 2D/PWA implementation in `docs/`. The next slice will first validate the adventure experience, art direction and responsive gameplay in this baseline before any large engine migration is considered.

## License

To be decided before public distribution. Game code, original art, third-party assets and historical source material may have different rights and attribution requirements.

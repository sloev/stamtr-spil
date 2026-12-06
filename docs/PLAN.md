# SPOR — Product & Technical Plan

**Product:** Offline-first, installable Danish pixel-art adventure  
**Protagonist:** Johannes, a living descendant exploring his family's past  
**Audience:** Danish-speaking players aged 10–16  
**Primary language:** Danish (da-DK)  
**Implementation baseline:** Static Canvas 2D/PWA in `docs/`  
**Status:** Product direction reset; existing investigation prototype is legacy material, not the target experience.

## 1. Product vision

SPOR is an exciting adventure game that lets children experience the real people, places and events of their family's history as a living, explorable world.

The player is Johannes, a living descendant whose connection to the past lets him encounter earlier generations. The exact narrative mechanism can emerge through the story; the emotional premise is that these are his family's places and people. Johannes explores farms, villages, roads, homes and landscapes, meets ancestors and other characters, discovers hidden routes and objects, and gets drawn into mysteries that make him want to keep going.

**The game is an adventure first.** Its primary rewards are wonder, atmosphere, character, discovery, playful challenge and story momentum—not research proficiency, source classification or completing a school-like investigation.

## 2. Pillars and priorities

1. **Atmosphere and sense of place:** detailed, beautiful pixel environments; distinctive silhouettes; changing light and weather; ambient sound; interiors and exteriors that feel inhabited.
2. **Memorable people:** characters with personality, humour, habits, relationships and emotional presence. Historical inspiration should be grounded; invented character details must be clearly fictionalized.
3. **Playful adventure:** responsive movement, platforming, exploration, secrets, shortcuts, environmental puzzles, meaningful inventory objects, light timing/stealth challenges and memorable set pieces.
4. **Mystery and story:** a clear reason to explore, discoveries that change what Johannes understands, and chapter endings that open a larger family story.
5. **Historical integrity:** research shapes the world and narrative without becoming the central gameplay task.

When trade-offs arise, prioritize a compelling playable adventure and a coherent sense of place over additional research UI or abstract evidence mechanics.

## 3. Johannes and the story frame

Johannes is a living descendant, not an ancestor and not a generic investigator. The player experiences the past through his perspective. His curiosity, reactions and relationships provide continuity between the present and earlier generations.

The story may use a mysterious transition, object, place or recurring phenomenon to connect Johannes to the past. Keep the mechanism open until the first chapter's story is designed; do not add lore merely to explain the game system.

Historical ancestors should be recognizable as people, not walking biographies. Give them routines, goals, humour, tensions and agency where supported by the historical record. A character's documented life can inspire a scene, but undocumented speech, thoughts, appearance and private motives must not be presented as fact.

## 4. Historical integrity, privacy and fiction

Research is the editorial foundation and world-building material—not the gameplay loop.

- Use reviewed, public, curated material from `sloev/tree` as the source of truth for historical claims.
- Never invent a date, event, relationship, quotation, document, discovery or outcome and present it as historical fact.
- Do not resolve an unanswered historical question merely to create a tidy ending.
- Clearly treat invented dialogue, composite characters, reconstructed scenes and connective events as fiction or dramatization.
- Keep internal provenance for factual story details. A lightweight optional journal entry may offer historical context for curious players, but players must never need to classify evidence to progress.
- Do not expose private, identifying or sensitive information about living relatives. Use only approved public material and apply a separate child-safety/privacy review.
- Never ingest private vault material, DNA/match data, private captures or unreviewed OCR.

A missing record can leave a question open; it is not permission to invent what the record might have said.

## 5. Core player experience

The intended loop is:

1. Arrive in a distinctive place and get a visual/story reason to explore.
2. Move through the environment—run, jump, climb, crawl, swim or use context-specific abilities.
3. Notice something unusual: a character, sound, object, landmark, hidden path or environmental change.
4. Interact with people and objects; learn through scenes, animation and concise dialogue.
5. Use inventory items, environmental clues or traversal abilities to reach new areas.
6. Find optional secrets and rewards that deepen the place and its people.
7. Uncover a story beat or mystery revelation that makes the next destination meaningful.

The journal is a supportive memory aid for characters, places, quests and collected keepsakes. It is not an evidence worksheet. Source citations and historical notes belong in optional context, not mandatory progression.

## 6. Adventure systems

### Must-have for the next slice
- Responsive, forgiving movement with reliable jump buffering/coyote time and clear collision.
- Distinctive protagonist animation and readable interaction feedback.
- One connected, richly dressed environment with multiple sub-areas.
- At least one memorable character encounter.
- One environmental puzzle with a satisfying physical solution.
- Optional secret route or hidden room.
- A small inventory/keepsake interaction that changes the environment or unlocks a route.
- Clear story objective and a satisfying chapter hook.
- Reliable local save and offline reload.

### Later candidates
- More traversal abilities, light stealth and timing sequences.
- Companion characters, multi-stage quests and larger connected regions.
- More complex inventory combinations and environmental storytelling.
- Optional historical-context journal pages.
- Co-op or CORVAX only after the single-player adventure is excellent.

### Explicitly not core systems
- Evidence classification as a progression gate.
- Drag-and-drop source comparison as a required activity.
- Mandatory working-theory writing.
- Archive-routing quizzes or source-criticism challenges.
- Timelines or genealogy charts as the main player interface.

Existing evidence-board code may be archived, removed from the main flow or retained as an optional journal experiment. It must not define the game.

## 7. Art direction and sound

Build a distinctive, detailed pixel-art world rather than relying on schematic geometric scenery.

- Prioritize one beautiful representative location: a farmstead and its surroundings, with a yard, farmhouse interior, outbuildings, lane, fields and a recognizable distant landmark.
- Use layered foreground, traversable midground and parallax background to create depth.
- Establish a compact but expressive palette for season, time of day, materials, interiors and weather.
- Use lighting, windows, hearth glow, dusk, rain, wind, water, foliage and ambient particles to make places feel alive.
- Create readable character silhouettes and expressive idle, walk, run, climb, jump, interact and dialogue poses.
- Use environmental audio and a restrained musical identity. Important gameplay information must also be communicated visually.
- Make interactive props tactile and visually distinct. Avoid generic floating clue markers as the main reward language.
- Keep the art original to SPOR; references may guide mood and craft, not copy protected expression.

## 8. World and story production

Start from real family locations and carefully selected historical lives. Turn them into coherent explorable spaces, not a collection of document references.

| Historical/family material | Adventure design use |
|---|---|
| Farms, villages, roads and landscapes | Connected levels with landmarks, paths, interiors and secrets |
| Ancestors and relatives from reviewed research | Characters grounded in known facts, with clearly fictionalized dialogue where needed |
| Documented events and journeys | Story moments, locations, obstacles and chapter transitions |
| Objects and material culture | Props, keepsakes, inventory and environmental puzzles |
| Unanswered family questions | Mystery hooks that remain honest about what is unknown |
| Research sources | Internal fact-checking and optional historical context |

The tree repository remains the editorial source of truth. Select a small amount of story-worthy, privacy-safe material and record provenance internally. Human review is required before historical content becomes a released character, scene or claim.

## 9. Technical architecture and delivery

The existing static Canvas 2D/PWA prototype in `docs/` is the current delivery baseline. Improve it enough to validate the next adventure slice before considering a large rewrite.

- Keep rendering, movement, world data, dialogue, inventory, saves and offline delivery separable.
- Preserve offline-first play after first load.
- Keep saves local, versioned and recoverable; never require an account for single-player.
- Respect mobile safe areas, touch reachability, keyboard controls and responsive viewport sizing.
- Use pixel-crisp scaling and test actual devices.
- Reassess Canvas versus Phaser only after the adventure greybox reveals real limitations.
- CORVAX/networking is out of scope for the next slice.

## 10. Privacy, accessibility and child safety

- No public chat, direct messages, stranger contact, advertising, loot boxes or manipulative streaks.
- No collection of personal data required for single-player.
- Exclude private and sensitive living-person information from game content.
- Provide readable text, subtitles/captions, clear interaction cues, adjustable audio and reduced motion.
- Essential progress must not depend on colour alone, hearing alone or pixel-perfect timing.
- Include configurable hints for puzzles and forgiving controls.

## 11. Production and quality gates

Before expanding the world, deliver one polished vertical slice with:
- A clear opening that establishes Johannes and the adventure premise.
- One distinctive location with meaningful visual depth and atmosphere.
- A small cast with memorable character presence.
- A complete short adventure path with exploration, traversal, one environmental puzzle, one optional secret and a story reveal.
- A satisfying ending beat and a reason to continue.
- Save/resume and offline play.

Test keyboard, touch, multiple screen sizes, save continuity, offline reload and a complete playable path. Syntax checks alone do not count as gameplay validation. Record browser/device tests separately and do not claim they passed until performed.

## 12. Immediate priorities

1. Retire the research-first product framing across documentation and player-facing copy.
2. Define Johannes' introduction, motivation, voice and connection to the past.
3. Choose one historically grounded, privacy-safe location for the opening chapter.
4. Write a short adventure story brief: opening hook, first character, exploration route, environmental puzzle, secret and chapter reveal.
5. Produce a pixel-art target screen and environment/character asset plan before expanding the level.
6. Greybox the adventure path and tune movement against the actual environment.
7. Add inventory/keepsake interactions and a lightweight optional journal.
8. Test the complete slice on keyboard and touch, then verify save and offline behaviour.

**North star:** Make children excited to explore their family's past because the world is beautiful, the people are memorable and the adventure is fun.

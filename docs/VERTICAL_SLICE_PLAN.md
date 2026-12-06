# SPOR — Adventure Vertical Slice

**Status:** New target direction; legacy investigation prototype is not the intended slice  
**Target:** One polished, self-contained 20–30 minute adventure  
**Protagonist:** Johannes, a living descendant  
**Audience:** Danish-speaking players aged 10–16  
**Platform:** Offline-first browser game  
**Implementation baseline:** Static Canvas 2D prototype in `docs/`

## 1. Purpose

Prove that SPOR is a genuinely enjoyable pixel-art adventure: a place players want to explore, people they want to meet, and a mystery that makes them eager to continue.

The slice is not a source-criticism exercise. It should demonstrate atmosphere, movement, character, exploration, playful problem-solving and story momentum. Family history provides the world and narrative material; it is not converted into mandatory research tasks.

## 2. Slice premise

Johannes is a living descendant who finds himself connected to an earlier moment in his family's past. The exact mechanism—an object, a place, a recurring dreamlike transition or something stranger—remains a story-design decision.

The opening should establish three things through play, not exposition:
- Johannes is from the present and has a personal connection to the people and places he encounters.
- The past is a tangible world with daily life, weather, sounds, buildings and people.
- Something small but intriguing has happened, giving Johannes a reason to explore and help.

Do not force a definitive time-travel explanation into the first minutes. Mystery and emotional clarity matter more than lore.

## 3. Player journey and pacing

| Beat | Approx. time | Experience |
|---|---:|---|
| Opening hook | 2–3 min | A striking transition into the past; establish Johannes and a clear immediate goal |
| Arrival and wonder | 3–5 min | Explore a beautiful farmstead/settlement; learn movement naturally |
| Meet someone | 3–4 min | A memorable character with a practical need, humour and personality |
| Explore and discover | 5–7 min | Traverse yard, rooms, lane or outbuilding; find an optional secret |
| Environmental puzzle | 4–6 min | Use an object, mechanism or environmental feature to open a route |
| Story reveal and hook | 2–3 min | Discover a meaningful family connection or new mystery that points to the next chapter |

Timing is a playtest target, not a timer. The player should be free to wander and inspect optional details.

## 4. Location and world design

Build one small but layered location, not a broad schematic village. The recommended starting point is a historically grounded family farmstead and its immediate surroundings, subject to confirming which location has the strongest reviewed material and usable visual references.

Potential sub-areas:
- Farmyard with tools, animals or everyday activity where supported by research and safe to fictionalize.
- Farmhouse interior with warm window light, kitchen/hearth atmosphere and distinct rooms.
- Barn, loft or workshop with vertical traversal and a hidden space.
- Lane, gate, hedgerow and nearby field that create a sense of a wider landscape.
- One landmark visible from multiple areas to orient the player.

Use environmental detail to reward looking: smoke from a chimney, wind in long grass, puddles, birds, creaking timber, light through a loft opening, distant activity and small animated props. Do not invent a specific historical building layout and present it as documented; label reconstructed scenery as an artistic reconstruction.

## 5. Characters

The slice needs only 2–4 well-realized characters.

### Johannes
- Present-day living descendant and player character.
- Curious, observant, warm and capable; not a historian or detective.
- Has a recognizable voice and emotional reactions.
- His relationship to the past should create wonder and personal stakes without exposing private details about living relatives.

### First historical encounter
Choose one ancestor or historically grounded person from reviewed, public research. Build the character around documented life circumstances. Give the scene a human-scale purpose: a task, a worry, a joke, a routine or a small moment of kindness.

Any invented dialogue, gesture, inner thought or composite trait must be treated as dramatization, not a recovered historical fact. Never invent a quote and attribute it as authentic.

### Supporting character(s)
Use only if they improve the adventure. Each should have a distinct silhouette, voice, goal and gameplay relationship. Avoid a crowd of exposition-givers.

## 6. Adventure mechanics

### Required
- Responsive running and jumping, with forgiving jump buffer and coyote time.
- Climbing or another traversal mechanic that is motivated by the location.
- At least one object interaction that feels tactile and changes the environment.
- One environmental puzzle with a legible physical logic.
- One optional secret, hidden room or alternate route.
- A small inventory/keepsake item with a meaningful use or story payoff.
- Clear feedback for interactable objects without filling the screen with markers.

### Good candidates
- Move a ladder, crate or tool to reach a loft.
- Use light, a shutter or a mirror to reveal a hidden detail.
- Follow sound, wind, footprints or moving environmental elements.
- Find a key-like object in an optional route and use it to open a shortcut.
- A gentle timing challenge involving a moving mechanism, water or farm activity.

Choose mechanics that belong naturally to the place. Avoid arbitrary locks, pixel hunting, punishing timers and mandatory precision platforming.

### Not part of the core loop
- Classifying sources as documented, interpretation, hypothesis or not established.
- Comparing evidence cards to pass a gate.
- Writing or revising a historical working theory.
- Archive-routing quizzes.
- Mandatory timeline or genealogy exercises.

A compact optional journal may remember people, places, quests and keepsakes. Historical background can be available as an optional, age-appropriate extra.

## 7. Art, animation and audio target

The visual target is a beautiful, detailed Danish pixel-art adventure with strong atmosphere.

Before producing a large asset set, create one representative target scene that demonstrates:
- A layered farmyard/house exterior with foreground, traversable midground and distant landscape.
- Readable architectural detail, vegetation, paths, fences and small lived-in props.
- A clear palette with warm interior light and cooler outdoor shadows.
- A time-of-day mood; test a second lighting state such as dusk, rain or overcast weather.
- Environmental animation: wind, smoke, water, leaves, animals or other details appropriate to the chosen location.
- Johannes with a readable silhouette and expressive idle/walk/jump/interact poses.
- One historical character whose design feels specific and memorable without claiming to be an authentic portrait.

Audio target: location ambience, footsteps/surface variation, interaction feedback, character cues and a restrained musical theme. Captions or visual equivalents must cover any essential sound information.

## 8. Story and historical integrity

Research is used behind the scenes to ground people, places, chronology, material culture and events. It is not the player's assignment.

For each historical story element, maintain an internal production note:
- What is documented and by which reviewed public source?
- What is interpretation?
- What is unknown?
- What is deliberately fictionalized for the adventure?

Do not invent historical facts, quotations, discoveries, documents or outcomes. Reconstructed dialogue and connective scenes are allowed only as clearly fictionalized dramatization. Unresolved family questions may remain mysteries; do not resolve them without evidence.

Do not include private, identifying or sensitive information about living people. Review possible collateral exposure when stories about deceased relatives could reveal something about someone living.

The player does not need to see the research ledger or classify any of these categories to finish the chapter.

## 9. Deliverables and milestones

### V0 — Story and location brief
- Johannes' introduction, motivation and voice.
- Chosen location and historical anchor.
- Opening hook, first character encounter and chapter mystery.
- A simple map of the farmstead and connected sub-areas.
- Environmental puzzle, optional secret and ending hook.
- Internal historical grounding and privacy review.

**Exit:** A compelling short adventure can be described scene by scene; every historical assertion is traceable; fiction is not mistaken for fact.

### V1 — Greybox adventure
- Complete traversal path through the location.
- Johannes movement and interaction.
- One character encounter with concise dialogue.
- One environmental puzzle and one optional secret.
- A beginning, reveal and chapter hook.

**Exit:** A new player can explore and complete the chapter without research quizzes or developer intervention.

### V2 — Art and atmosphere
- Representative pixel-art scene and approved art guide.
- Farmstead tiles, layered backgrounds, props and character sprites.
- Lighting/weather pass and environmental animation.
- Ambience and interaction sound.

**Exit:** The location feels distinctive and inviting; players remember at least one visual moment and one character.

### V3 — Adventure feel and usability
- Movement tuning, collision and traversal polish.
- Tactile object/inventory interaction.
- Clear objectives and optional discovery feedback.
- Lightweight journal for story memory.
- Keyboard/touch accessibility and responsive UI.

**Exit:** Movement feels reliable, puzzles are understandable, optional exploration is rewarding and no essential action depends on pixel-perfect timing.

### V4 — Persistence, offline and playtest
- Reliable local save/resume.
- Offline cache includes all required assets.
- Test keyboard, touch, mobile/tablet and desktop.
- Playtest with an appropriately consented target-age group.

**Exit:** Players understand what Johannes is trying to do, enjoy exploring, can finish the chapter, and want to see what happens next.

## 10. Playtest questions

Ask after play, without turning the session into a lesson:
- Which place or moment do you remember most?
- Which character did you like or want to know more about?
- Did you understand why Johannes was exploring?
- Where did you feel curious to go next?
- Was the puzzle satisfying? What made it easy or hard?
- Did you discover anything optional?
- What do you think the mystery might lead to?
- Would you play another chapter?

Success is measured by enjoyment, curiosity, place/character recall, navigation clarity and desire to continue—not source classifications or research accuracy quizzes.

## 11. Immediate next actions

1. Write Johannes' opening scene and define the first transition into the past.
2. Select the first farmstead/location from reviewed public family-history material.
3. Design a compact map with 4–5 connected sub-areas.
4. Create a visual target screen before adding more geometry.
5. Greybox the opening, traversal, character encounter, puzzle, secret and reveal.
6. Replace the current evidence-gate progression with adventure objectives and environmental interactions.
7. Build the journal as an optional story/keepsake companion, not a research board.
8. Test the complete path on real keyboard and touch devices; separately verify save and offline behaviour.

**North star:** Johannes should make players feel they are visiting a world their family once inhabited—and that there is always one more place worth exploring.

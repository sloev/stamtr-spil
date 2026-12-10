# SPOR — Kapitel 01: Gården

**Status:** Første playable implementation / narrative and art brief  
**Runtime:** `docs/game.js`, Canvas 2D, no bundler  
**Save key:** `spor-adventure-v1` (kept separate from legacy prototype)

## Player promise

Johannes discovers that a small brass button from a family photograph is connected to a place in the past. He arrives in a Danish farmyard and meets a sharp-witted woman who needs practical help. Helping her opens the barn; exploring above it reveals a hidden keepsake and a message addressed to a future descendant.

The chapter should feel like a visit, not a lesson. The player can wander, climb, talk, inspect and discover at their own pace.

## Story beats

1. **Transition — 0–3 min.** A present-day brass button warms in Johannes' hand. The sound of the house falls away and the farmyard resolves around him. Do not explain the mechanism yet.
2. **Farmyard — 3–8 min.** A wide establishing view gives the player a readable route: farmhouse and garden to the left, yard in the middle, barn to the right, loft silhouette above. Let players move, jump, inspect the well, laundry line, garden and cart.
3. **First ancestor — 8–12 min.** Meet Maren, a practical, funny woman with a job to finish. She is trying to free a jammed barn door before the rain gets in. She does not explain genealogy. Her humour is dry and affectionate; she treats Johannes as an unexpected pair of hands.
4. **Adventure puzzle — 12–18 min.** Find the loose oak beam beside the cart, carry it to the barn and wedge it beneath the stuck door. The player understands the physical logic from the shape of the gap and Maren's short hint. The door lifts; the ladder and loft become accessible.
5. **Secret — 18–23 min.** Climb the ladder and explore the loft. A loose floorboard behind stacked hay hides a cloth pouch, a small key and a paper scrap bearing the same uneven five-point star as Johannes' button. Optional discovery should feel tactile and earned.
6. **Reveal — 23–26 min.** Behind a patch of mismatched boards, Johannes finds a photograph of two people at the farm gate. Its reverse carries a short message: “Til den, der kommer efter os. Se efter stjernen, når huset tier.” The star matches his button. He has not solved the family mystery; he has found a reason to continue.

## Farmstead blockout

Canvas world: 1,840 × 540 logical pixels. Ground baseline: y=438. Camera follows Johannes with a soft horizontal lead.

| World x | Landmark | Gameplay |
|---:|---|---|
| 70–360 | Farmhouse, orchard edge and garden | Arrival view, optional inspection |
| 270 | Brass button / arrival echo | Short contextual interaction |
| 420 | Maren by the yard | First character, objective hint |
| 540–670 | Well, laundry line and handcart | Environmental storytelling |
| 755 | Loose oak beam | Pick-up object |
| 855–1215 | Barn façade and jammed double door | Main puzzle location |
| 965 | Door wedge point | Use beam to lift door |
| 1090 | Loft ladder | Climb after opening the barn |
| 1050–1350 | Lower loft platform | Hejseværk and traversal |
| 1420–1670 | Upper loft platform / hay storage | Secret and reveal |
| 1515 | Loose floorboard | Optional hidden pouch |
| 1645 | Mismatched boards | Main story reveal |

The scene is an artistic reconstruction, not a measured reconstruction of a documented building. Replace the provisional layout if reviewed location research identifies a better family farmstead.

## Character: Maren (provisional)

**Production status:** Working name and fictionalized character placeholder. Do not present her as a verified ancestor until the editorial team selects a documented, privacy-reviewed person and checks chronology, location and life circumstances.

- **Silhouette:** sturdy posture, headscarf, rolled sleeves, apron; warm rust and oat palette.
- **Personality:** practical, quick, wry, kind without sentimentality.
- **Immediate want:** get the barn door unstuck before weather turns.
- **Gameplay role:** gives one useful hint, reacts to the player's success, and makes the yard feel inhabited.
- **Voice:** short sentences, concrete observations, dry humour. No genealogy lecture.
- **Historical integrity:** all current lines are fictional dramatization. Never attribute them as recovered quotations.

## Puzzle specification

**Object:** a loose oak beam, initially lying beside the handcart.  
**Target:** the lower edge of the jammed barn door.  
**Action:** press E near the beam to pick it up; move to the door and press E to wedge it in place.  
**Feedback:** a timber creak, dust motes, door shifts upward; the ladder becomes a clear route into the loft.  
**Hint ladder:** Maren's first line names the beam; if playtests show confusion, add a visual ghosted beam silhouette at the door gap.  
**Accessibility:** no timing requirement, no pixel-perfect placement and no inventory juggling.

The current implementation uses a one-button contextual carry/place action. The next interaction pass should add a short beam-lift animation, wood sound and a small camera response.

## Secret and reveal

- Optional secret: loose floorboard behind the hay stack, containing a cloth pouch, key and star-marked scrap.
- Main reveal: a hidden photograph and message. The photo composition should show two figures at the farm gate; avoid claiming they are identifiable historical relatives until source review.
- Narrative function: the matching star makes Johannes' arrival feel intentional while leaving the mechanism and family connection unresolved.
- Do not use a real living person's image or private information.

## Lightweight runtime architecture

The current implementation deliberately stays in the existing static app:

- `game.js`: bootstrap, fixed logical canvas, input, update/render loop, scene state and save.
- `world`: world dimensions, platforms, ladder, beam and door state.
- `actors`: data-driven interaction targets with id, world position, vertical position, radius and type.
- `state`: versioned local save flags; no account or server.
- DOM overlays: arrival title, dialogue, pocket journal and chapter reveal.

Next extraction points (only when the game.js implementation grows): `player.js`, `world-farmstead.js`, `interactions.js`, `dialogue.js`, `save.js`. Do not split files simply for architecture's sake.

## Art pipeline — first milestone

Create one approved 960×540 target screen before producing a tileset. Composition should read as three depth bands:

1. **Far:** soft South Jutland fields, hedgerows, distant rooflines and muted sky.
2. **Playable middle:** farmhouse, barn, yard path, cart, well, garden, fence and ladder. Every traversable edge must remain legible.
3. **Near:** grass tufts, flower heads, fence posts and a few soft occluders that frame the player without hiding interaction points.

Palette: cool blue-green outdoor shadows, weathered timber, lichen greens, warm straw, clay-red details and amber window light. Use restrained clusters and texture; avoid flat vector-like building silhouettes. Keep pixel scale and outline weight consistent with the existing Johannes sprites.

### Required art deliverables

- Farmstead panorama/background, separated into far/mid/foreground layers.
- Farmhouse and barn façade with doors, roof, loft window and readable timber details.
- 3–5 reusable vegetation clusters, fence segments, stone/earth path pieces.
- Well, laundry line, handcart, oak beam, pulley, hay stack and loose floorboard props.
- Maren sprite: idle, talk, work/lean, two-frame gesture.
- Johannes: idle, walk, jump, climb, carry beam, interact.
- Small effects: chimney smoke, wind in grass, drifting dust in barn light, soft leaf movement.
- Optional dusk/rain lighting pass after the daylight target is approved.

Keep original source art, layered masters and optimized runtime exports separate. Record artist, source, permission/license and any historical reference. Never use a generated or concept-board historical portrait as an authentic ancestor likeness.

## Immediate implementation sequence

1. Replace the old default entry point and preserve the old research game at `legacy-index.html`.
2. Complete the arrival/farmyard movement loop, interactions and local save.
3. Add the beam/door puzzle, ladder traversal and loft interactions.
4. Add the optional secret and reveal, then run a full keyboard/touch playtest.
5. Replace the current procedural blockout with the approved target scene and authored pixel-art layers.
6. Tune pacing toward 20–30 minutes by adding optional inspection, character responses and environmental animation—not filler.

## Known prototype gaps

- Current scenery is a code-drawn blockout, not the approved art milestone.
- Sound, interaction animations, forgiving jump buffer/coyote time and robust collision are not yet implemented.
- The chapter is a short playable opening path, not yet a verified 20–30 minute experience.
- Maren and the family photograph are fictional placeholders pending editorial/historical review.
- Test keyboard, touch, save/resume, offline reload and multiple viewport sizes before calling the slice complete.

# GAME_IDEAS — mekanik-idékatalog for SPOR

Indleveret af forfatteren (december 2026). Kataloget bruges som
diversitets-checkliste: kapitler skal variere rum, mekanik, gådetyper og
NPC-sætning. ADOPT-linjerne er forslag, ikke løfter; alt, hvad der kræver
engine-ændringer, går via en separat engine-patch — ikke via kapitler.

---



## A. Space and navigation

**1. Walk-box panorama, blocked diagonals**
320×200 screen; 4 walkboxes; 24px door rects; diagonals disabled; longest walk pinned ~4s.
ADOPT: `walkboxes[]` per room; pathing ignores diagonals; 4s walks only where something changes mid-walk.

**2. Dead-scenery ratio**
9 visible structures, 4 enterable. Other 5 painted, one examine line each. Signals settlement without content cost.
ADOPT: build check — every non-enterable structure needs a `look` string.

**3. Foreground occluder pass**
Bollard/hedge/cart layer above actor, below UI. Depth with zero collision cost.
ADOPT: single `fg` render pass, z-index above actors.

**4. Crowd as collision geometry**
20 actors on loops, solid bodies, 2 fast alleys blocked by climbable crates.
ADOPT: reuse critter walker; `solid:true` on crowd actors.

**5. Climb surface**
Trellis/pipe = climbable box, 2-frame hand-over-hand, can be dislodged by a ground actor.
ADOPT: `climb:true` box type; only where an upper floor matters.

**6. Transition cost as pacing**
Instant 4-exit scroll, no walkbox; a misclick costs a full transition.
ADOPT: 8px exit-rect hysteresis so edge taps don't chain-scroll.

**7. Non-euclidean shuffle**
4×4 grid, exits permuted per save, 3 anchor cells, 13 near-identical.
ADOPT: 3×3 version, 2 anchors, marsh or plantation.

**8. One-way entry**
Enter freely, exit opens only from inside.
ADOPT: `entered_from` flag blocks backtrack until `door_open`.

**9. Unreachable vantage point**
A high window/loft you can see but not reach for 2 acts; examine text only.
ADOPT: `vista:true` prop; converts to a real room later via `enterable_if`.

**10. Squeaky-floor sub-zone**
A floor region where walking is audible; NPCs on the other side react.
ADOPT: `noisy:true` rect; NPC `hear` handler.

**11. Mud/snow footprint trail**
Walking leaves 6 decaying marks; pursuers and later you can read them.
ADOPT: particle decal pool, 6 max, 20s fade.

**12. Doorway you must be crouched to pass**
Half-height gap; forced anim state on entry.
ADOPT: `crouch_only` on door rect, auto-applies pose.

**13. Two-tier ground**
Lower yard, upper barn floor, ladder only. Same screen, two walkbox sets.
ADOPT: `tier` int on walkboxes, exclusive activation.

**14. Sight-line gate**
You can only see the target from one tile band; standing elsewhere, the examine fails.
ADOPT: `sightline` rect list per prop.

**15. Room that narrows**
Each act adds props that shrink walkable area, so backtracking gets slower.
ADOPT: `clutter[]` appended per flag; walkboxes recomputed.

## B. Room composition and density

**16. 30-interactable room**
One 320×200 room, 30 distinct clickables, 2/3 decoys with better text than the real ones.
ADOPT: 8–12 interiors, 20+ exteriors; decoys must have the best `look` text.

**17. Authored everything**
No shared boilerplate. Every wall, hinge, bucket answers specifically.
ADOPT: proofread export gains a "missing look" report.

**18. Backdrop-only structures**
Painted, one examine, no door, excluded from interior budget.
ADOPT: `bg_only` tag.

**19. Landmark triad**
Every exterior carries 3 unique, permanent, non-interactive landmarks so the player can name where they are.
ADOPT: `landmarks[]` required on exteriors.

**20. Prop that lies about its function**
A barrel that is a stool, a book that is a doorstop. First examine corrects.
ADOPT: `actual_use` field hidden until `look`.

**21. Descending density**
Chapter 1 room has 10 props, chapter 30 room has 25. World thickens as player literacy grows.
ADOPT: per-chapter `density` target in template.

**22. Room that is only a view**
No walkbox, one exit, 4 props, 2s visit. Breathing room.
ADOPT: `view_only:true`.

**23. Interior with one wrong thing**
A single misplaced object (a chair on a table) that is the whole puzzle's tell.
ADOPT: `anomaly:true` prop, flagged in chapter notes so it isn't accidentally fixed.

**24. Shared wall between two rooms**
Two adjacent rooms use the same backdrop crop mirrored, so the player learns the building's shape.
ADOPT: `mirror_of` on room, shares asset id.

## C. Verb and affordance model

**25. Nine-verb grid**
Open/Close/Push/Pull/Walk/Pick/Look/Talk/Use. Two verbs inert on the first map; trying them yields the loose-plank hint.
ADOPT: no grid — a dead tap target that emits the hint string.

**26. Verb restriction as ownership**
Pick Up disabled room-wide; keeper slaps your hand.
ADOPT: `no_take:true` + dedicated refusal.

**27. Overloaded single verb**
One verb climbs, opens, scratches. Puzzle becomes *which target*.
ADOPT: single `use` on tap, branch by target id.

**28. Point-at instead of take**
Tap makes the character point; the NPC responds; no inventory entry.
ADOPT: `point` anim + response table.

**29. Bark-only NPC wall**
Crowd: one line, turns away. Four real NPCs found by examining, not talking.
ADOPT: `bark` field, 3s cooldown; real dialogue gated behind prior `look`.

**30. Refusal as state readout**
"He isn't interested yet." Refusals double as progress display.
ADOPT: `refusals{}` table, one per gate, obliquely names the precondition.

**31. Disabled verb teaches structure**
Push on the pier: "the boards creak." A dead verb pointing at the live object.
ADOPT: `hint_on_wrong_verb` per prop.

**32. Target that only accepts one verb**
The kettle accepts Fill only; Use returns "it's a kettle."
ADOPT: `verbs_ok[]` allowlist, everything else gets a specific refusal.

**33. Combined-verb target**
Two inventory items used on each other inside a container.
ADOPT: `combine` table, result id + failure strings.

**34. Silent target**
Some props give no text on use, only an animation. Trains observation over reading.
ADOPT: `silent:true`; 1 per chapter.

**35. Examine that changes the prop**
Looking at the seal makes it legible; the prop is different after.
ADOPT: `on_look_state` transition.

## D. Inventory

**36. Six slots**
Hard cap. Overflow drops to ground at the player's feet.
ADOPT: cap 6, drop-on-overflow, ground items recoverable.

**37. Follower slot tax**
A followed NPC occupies a slot for the act.
ADOPT: `follows:true` reserving slot 6.

**38. Tool that is also a weapon of last resort**
The marlinspike pries and, once, cuts.
ADOPT: `dual_use` item, second use only in one room.

**39. Item that degrades**
Rope cut twice: second cut too short for the bridge.
ADOPT: `length` int on item; uses consume units.

**40. Item that is consumed by its own solution**
Sardine tin distracts the cat and is gone.
ADOPT: `consumed_on_use:true`.

**41. Item you must give away**
The ledger leaves inventory permanently when shown.
ADOPT: `give` verb removes item; journal keeps the fact.

**42. Container item**
Basket holds 2 items; items inside don't cost slots.
ADOPT: `capacity:2` on item, nested render in inventory bar.

**43. Item that spoils**
Fish is fine for 60s, then "it smells" and can only be given to the cat.
ADOPT: `decay_ms` + `decayed_variant`.

**44. Item with a wrong owner**
An item can be shown to 5 NPCs, only 1 cares.
ADOPT: `wants[]` per NPC, generic "not mine" for the rest.

**45. Two items with identical names**
"Key" and "Key." Player must use context to tell them apart.
ADOPT: `same_name_group` with distinct icons.

**46. Journal as inventory index**
Journal auto-lists carried items with where each was found.
ADOPT: `found_at` field, rendered in Lommebogen.

## E. Puzzle primitives

**47. Three-step chain**
Pry plank → key → ledger. Three items, three swaps, one look-at.
ADOPT: chain length 3, sub-steps tracked in journal.

**48. Single item, two use-sites**
Rope for the bell and the bunting; cut order matters.
ADOPT: one dual-site item per chapter, ordering asserted in md.

**49. Material state chain**
Paint → kettle → pump → brazier → soften.
ADOPT: 3-state prop, state in room data.

**50. Consumable distraction**
Cat → sardine.
ADOPT: `distract` + consumed item.

**51. Repairable bridge**
Trellis needs clothesline first.
ADOPT: `broken` + `repair_with`, persists.

**52. Look-at under light**
Ledger illegible until lit; two strings, one prop.
ADOPT: `lit` zone, degraded `look` variant.

**53. Threshold gate**
Exit at ≥6 anchors; rewards engagement, not luck.
ADOPT: counter in room state, journal shows progress.

**54. Chaos-to-structure**
Chalk converts maze cells to anchors, costing a slot per mark.
ADOPT: any maze gets a marking tool.

**55. Graded parallel entries**
3 valid entries, easiest yields least info.
ADOPT: 2 entries — short/no-info and long/one-fact.

**56. Swap puzzle**
Two NPCs hold each other's needed item; you must broker.
ADOPT: `swap_pair` ids, both refuse until the other is referenced.

**57. Weight puzzle**
Cart needs ballast; 3 heavy props, one is also needed elsewhere.
ADOPT: `weight` int, sum check on a threshold.

**58. Sound puzzle**
Ring the bell to make the dog howl, which scares the birds off the roof.
ADOPT: `on_sound` trigger fan-out, 2 hops max.

**59. Reflection puzzle**
Mirror the lamp off the window to read the ceiling inscription.
ADOPT: `mirror` prop with target rect.

**60. Drain puzzle**
Block the sluice to raise the water level enough to float the boat.
ADOPT: `level` int on water rect, threshold triggers state.

**61. Feed-the-animal**
Goose eats the grain, follows, then is shut in the shed.
ADOPT: `bait` item + `lure` follow + `pen` trigger.

**62. Wear-the-thing**
Put on the apron to be admitted to the kitchen.
ADOPT: `wearable` item, `worn` flag checked by NPC.

**63. Wrong-tool damage**
Using the axe on the hinge breaks it irreversibly; saw is correct.
ADOPT: `damage_on_wrong:true` with an alternate later route.

**64. Puzzle solved by an NPC, not you**
You only create the conditions; the smith does the work.
ADOPT: `delegate` trigger; journal records it as the smith's act.

## F. Multi-step and interlocking chains

**65. Circular dependency**
Rope serves bunting and bell; the loop is deliberate and must be sequenced.
ADOPT: assert in md that both uses precede the second use.

**66. Four-stage chain across rooms**
Pump → kettle → brazier → window.
ADOPT: chain across 3 rooms, journal splits into 3 sub-goals.

**67. Chain with a dead branch**
Two plausible chains, one is a decoy that ends in "not this one."
ADOPT: `dead_branch` id, one refusal line and a nudge.

**68. Chain gated by time of day**
The pump only runs in the morning.
ADOPT: `tod` on interaction, chapter has 2 fixed times.

**69. Chain gated by NPC presence**
Can't move the crates while the carter watches.
ADOPT: `absent_when` NPC id.

**70. Chain that requires an audience**
The mayor only announces with 3+ people present.
ADOPT: `witness_count` check.

**71. Cross-chapter chain**
Chapter 5 gives an item used in chapter 7.
ADOPT: `carry_over[]` in save, allowed but rare.

**72. Chain that unlocks its own tool**
Find the crowbar to open the crate that holds the crowbar's case.
ADOPT: `tool_of_tool` pairing, keep to 1.

## G. Gates and locks

**73. Item-proof gate**
Guard accepts only after the bribe flag.
ADOPT: `requires[]` on exit, per-missing-element refusals.

**74. Soft lockout guard**
Character refuses to leave without the map scrap.
ADOPT: `needs_before_exit`.

**75. Flag-gated building**
Backdrop becomes enterable on flag; bystander barks so it's noticed.
ADOPT: `enterable_if` + announcement line.

**76. Interior unbar**
First task in a one-way room is the bar itself.
ADOPT: `unbar` as the room's opening objective.

**77. Multi-key lock**
Two keys, different places, one lock.
ADOPT: `requires_all[]`.

**78. Lock you can pick but shouldn't**
Picking leaves the lock broken; the key route is cleaner later.
ADOPT: `picked` flag with a downstream consequence.

**79. Guard with a patrol window**
Gate is only passable during 6s of each 20s loop.
ADOPT: `patrol_window` on NPC, `passable_when` on rect.

**80. Gate that opens only when you carry nothing**
Crawlspace: items must be dropped first.
ADOPT: `empty_hands:true` on the rect.

**81. Password gate**
Three-token phrase assembled from 3 NPCs.
ADOPT: `phrase_parts[]`, order-checked at the door.

**82. Gate that needs a document signed by an earlier NPC**
Signature state on the item.
ADOPT: `signed_by` field on item.

**83. Locked from the wrong side**
You can see the lever through the gap and must hook it with wire.
ADOPT: `reach_through` rect.

## H. Dialogue systems

**84. Fixed tree, re-ask loop**
5 nodes, no branches, exhausted topics grey out.
ADOPT: `topics[]`, hub return.

**85. Conditional greetings**
3 variants selected by held item.
ADOPT: `greeting_by_item`.

**86. Gossip as currency**
6 rumors elsewhere, 3 spendable here.
ADOPT: `rumor` item class, consumed on purchase.

**87. Hidden patience**
Fast spending raises prices; no meter.
ADOPT: `patience` int, +25% at 0, surfaced only in tone.

**88. Wrong answer costs clock**
One branch burns 30s of a 120s clock.
ADOPT: `penalty_s` on choice node.

**89. Exposition NPC who leaves**
Dumps context once, gone forever.
ADOPT: `once:true` + `leave_after`.

**90. Subplot per transaction**
Each purchase yields one line about a brother — the B-plot and the act-2 route.
ADOPT: every economy action writes one journal entry.

**91. NPC who lies**
First account is wrong; a second NPC contradicts; the journal keeps both with attribution.
ADOPT: `source_attr` on journal facts, contradictions preserved.

**92. NPC who won't talk until you're vouched for**
Third party must introduce you.
ADOPT: `introduced_by` precondition.

**93. Dialogue that changes the room**
An NPC moves a chair while talking.
ADOPT: `on_topic_effect` room mutation.

**94. Overheard conversation**
Two NPCs talk; you can only listen, not join, until they finish.
ADOPT: `overhear` zone, dialogue plays as ambient.

**95. Reply that is only an action**
NPC answers by handing you something.
ADOPT: `give_on_topic`.

**96. Dismissive animal**
Four lines, all condescending.
ADOPT: `animal_tree`, 4 nodes, no function.

**97. NPC who repeats your words back wrong**
Distorted paraphrase of your last topic.
ADOPT: `echo_topic` with a substitution table.

## I. NPC behavior

**98. Patrol loop as clock**
Waypoint loop, 20s, readable and timeable.
ADOPT: 4–6 waypoints, no state machine.

**99. Immovable actor**
Can't be pushed past; forces detour.
ADOPT: `immovable:true`, 2 per crowd room.

**100. Actor who follows on a condition**
Follows while you hold food; stops when you don't.
ADOPT: `follow_if_item`.

**101. Actor who blocks a door when idle**
Body in the frame; must be lured away.
ADOPT: `blocks_rect` while idle.

**102. Actor who takes an item you drop**
Drops are not safe near them.
ADOPT: `scavenges:true`.

**103. Actor who reacts to sound**
Hears the bell, comes to investigate.
ADOPT: `hear` handler, 1 actor per chapter.

**104. Actor with a daily routine shown once**
A full visible routine in chapter 1 teaches that routines exist.
ADOPT: `routine[]` demo actor, then trust the player.

**105. Actor who notices a state change**
Sees the repaired fence and comments once.
ADOPT: `on_flag_bark` single-fire.

**106. Silent actor with one action**
Nods, spits, closes a shutter. No text at all.
ADOPT: `silent_actor` with 1 anim.

## J. Failure and recovery

**107. No death, no default timer**
Zero fail states in normal play.
ADOPT: keep. Any timer must be diegetic.

**108. One irreversible loss**
Item in water, no recovery, reload prompt.
ADOPT: one loss per 5 chapters, always at a visible edge.

**109. Persistent annoyance**
Woken cat follows, eats a slot.
ADOPT: `follows:true` reserving a slot.

**110. Soft consequence over block**
Missed announce loses a subplot until revisit.
ADOPT: `lost_until_revisit[]` surfaced as "uafsluttet."

**111. Damage state**
Broken hinge is usable but noisy.
ADOPT: `damaged` flag, alternate text and louder step sound.

**112. NPC who is now angry**
Refuses 3 topics permanently after a wrong act.
ADOPT: `anger` flag with a topic denylist.

**113. Recoverable stuck state**
Character can always walk out; nothing traps.
ADOPT: assert every room has a free exit unless `one_way`.

## K. Hints

**114. Two-stage idle escalation**
Nudge at 90s, explicit at 180s.
ADOPT: `engine.js` timers, per-chapter override.

**115. Transition-count hint**
40 transitions with no progress → narrator line.
ADOPT: counter reset on any flag flip.

**116. Refusal that names the missing thing**
"{missing} — ikke endnu."
ADOPT: template with injected element.

**117. Hint via a bystander**
Not the narrator: a passer-by mutters the answer.
ADOPT: `hint_actor` preferred over narrator text.

**118. Hint that is a wrong hint**
Deliberately misleading, corrected later.
ADOPT: `hint_wrong` string, 1 per act.

**119. Self-hint through the journal**
Unfinished goals are listed in the character's own voice.
ADOPT: Lommebogen "uafsluttet" section.

## L. Timers and set pieces

**120. Hard-clock set piece**
120s, bell rings, square empties, one pass.
ADOPT: timer as a visible bell rope, no bar.

**121. Soft clock**
Nothing ends, but NPCs drift away over 5 min.
ADOPT: `drift` schedule, crowd count decays.

**122. Continuous scroll map**
14 screens, no load, crowd as level.
ADOPT: one wide room or 3 instant-scroll rooms.

**123. Set piece with 3 concurrent objectives**
All in one pass, 2 of 3 suffice to continue.
ADOPT: `objectives_required:2`.

**124. Time-of-day shift mid-scene**
Light changes and shadows move, one puzzle becomes possible.
ADOPT: `tod` transition with palette swap.

**125. Weather change as a gate**
Rain fills the barrel; before that, the barrel is empty.
ADOPT: `weather` flag, 2 states per chapter.

## M. Economy

**126. Barter only**
No coin. Curiosities earned by talking.
ADOPT: barter in 1930 and 1792 chapters; no currency.

**127. Decoy stock**
3 real, 6 junk, junk has better text.
ADOPT: ratio enforced in template.

**128. Reshuffle on re-entry**
Shelf contents change per visit, seeded per save.
ADOPT: `reshuffle:true`, seed from save id.

**129. Price in favors, not goods**
Payment is an errand, not an item.
ADOPT: `cost_errand` id resolved before purchase.

**130. Credit after idle**
3 min idle → shopkeeper offers credit, debt tracked.
ADOPT: `debt` int, repaid by one later errand.

## N. Non-puzzle reward

**131. Collectible with no function**
14 pressed flowers; journal counts them.
ADOPT: `collectible` class, 3–5 per chapter.

**132. One-line flavor everywhere**
Every surface answers.
ADOPT: proofread "missing look" report.

**133. Optional deep-examine**
A prop that rewards 3 successive examines with a small story.
ADOPT: `look_stages[]`, 3 max.

**134. Hidden room behind scenery**
One per chapter, no quest marker.
ADOPT: `hidden_exit` with a 12px rect.

**135. Journal entry for a place, not a task**
Standing somewhere long enough writes a description.
ADOPT: `dwell_ms` → journal line.

**136. Portrait/gallery of minor characters**
Met NPCs get a journal silhouette with one line.
ADOPT: `met` set, silhouette in Lommebogen.

## O. Sound

**137. Footstep material variants**
Wood, gravel, stone, mud — 4 sets, tells you the surface.
ADOPT: 4 sample sets, resolved by walkbox tag.

**138. Ambient loop per room**
Insects, rain, a distant pump.
ADOPT: `ambience` id per room, crossfade 800ms.

**139. Silence as a signal**
One room has no ambience at all.
ADOPT: `ambience:none` used once.

**140. Diegetic cue for state**
The pump gurgles only when primed.
ADOPT: `state_sfx` on props.

**141. Animal call as navigation**
The goose honks from off-screen; direction is information.
ADOPT: pan by x-offset.

## P. UI and feedback

**142. Hover verb preview**
Pending verb shown before click.
ADOPT: hover label; on touch, first tap shows label, second acts.

**143. Pointing sprite**
250ms point anim, non-blocking, covers the walk.
ADOPT: `point` anim before `walk`.

**144. Fixed stop offset**
2px for small targets, 12px for large.
ADOPT: `stop_offset` per target class.

**145. Progress readout in refusal**
Refusal names the missing element.
ADOPT: injected template.

**146. Inventory bar shows found-at**
Tooltip per item.
ADOPT: `found_at` on hover.

**147. Journal styling per fact class**
Documented / interpreted / unknown are visually distinct.
ADOPT: 3 styles in `ui.json`, never merged.

## Q. State and save

**148. Flag-per-interaction**
Every meaningful act sets a named flag.
ADOPT: `flags{}` in save blob, keys namespaced `ch07.`.

**149. Assertions in chapter source**
Ordering constraints written as asserts, checked at build.
ADOPT: `assert:` lines in md, `build_chapters.py` fails on violation.

**150. Local-only state**
Nothing needs a server.
ADOPT: all flags local; hint timers from `performance.now()`, paused on blur.

**151. Resumable mid-puzzle**
Save at any point, reload restores exact prop states.
ADOPT: prop state in save, not derived.

**152. Replay keeps collectibles**
New run retains found collectibles and journal facts.
ADOPT: `persistent[]` separate from run state.

## R. Narrative delivery

**153. Fact lands on discovery, not explanation**
Journal writes when the object is examined.
ADOPT: journal fire on `look`, never on dialogue alone.

**154. Source attribution on every fact**
Who said it, which book, which year.
ADOPT: `source_attr` required field.

**155. Preserved contradiction**
Two dates, both kept, both attributed, neither resolved.
ADOPT: `conflict_pair` linking two facts.

**156. Scene that only sets mood**
No puzzle, no fact, 20s, one beautiful room.
ADOPT: `mood` chapter slot.

**157. Ending that stays open**
Last screen is a question, not a resolution.
ADOPT: `open_end` flag per arc.

**158. NPC who is wrong in a period-appropriate way**
Not a liar — a person with 1930s assumptions.
ADOPT: `period_bias` note in character sheet.

## S. Tone and authoring rules

**159. One joke per screen, maximum**
Comedy density capped so it never undercuts the place.
ADOPT: lint the `look` strings for joke count.

**160. Humor from the object, not the narrator**
The object is absurd; the prose is straight.
ADOPT: no narrator asides.

**161. NPC who is bored of you**
Standard greeting is flat; enthusiasm is earned.
ADOPT: `flat_greeting` default.

**162. Child-scale world**
Doors, tables, and counters sized to a 12-year-old's eyeline.
ADOPT: horizon at 60% height, props scaled 0.9.

**163. Place before plot**
First 30s of any chapter is arrival and looking.
ADOPT: `arrival_ms:30000` before first gate opens.

**164. Named minor characters**
The ferryman has a name and one opinion.
ADOPT: `named:true` on 2 NPCs per chapter, checked against the privacy list.

## T. Period-specific affordances

**165. Administrative object as key**
A matrikel number, a parish register page, a signed deed.
ADOPT: 1 chapter puzzle turns on a period document, not a generic key.

**166. Authority as a lock**
Only the sognefoged may open the gate; you must fetch him.
ADOPT: `authority` role check on interactions.

**167. Currency of reputation**
Being seen with the right person opens doors.
ADOPT: `seen_with` set, checked at gates.

**168. Season-locked route**
The ford is passable only in summer.
ADOPT: `season` flag on exit.

**169. Tool of the trade as puzzle grammar**
A typographer's composing stick, a miller's sluice key.
ADOPT: every chapter gets one trade tool with 2 uses.

**170. Document that must be read aloud to someone**
Literacy is social, not private.
ADOPT: `read_to` interaction, target NPC required.


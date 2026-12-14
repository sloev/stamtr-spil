# SPOR — Diversity Plan: Engine v2 + the 33-Chapter Pass

**Status:** approved by the owner — implementation underway (phase order: engine/world-verbs → waves 2a–2g → engine/polish).
**Repo state:** `sloev/stamtr-spil` main @ `3663c3b` (PR #10 merged: chapters 31–33 + `docs/GAME_IDEAS.md`). 33 chapters live, all validated by `tools/build_chapters.py --check`.
**Prepared from:** the feedback review you pasted (LucasArts principles + per-chapter applications), `docs/GAME_IDEAS.md` / `games.ideas.md.txt` (170 ADOPT lines, §1–§170), a full audit of all 33 chapter `game` blocks, and `docs/engine.js` / `tools/build_chapters.py` / `docs/rooms.js` source.

---

## 1. Guiding principles (non-negotiable)

1. **Never die, never soft-lock.** Every refusal teaches; every room keeps a free exit unless explicitly `one_way`; the brass button can never be lost (§107, §113).
2. **Observation beats reading.** The best rewards go to looking at the right thing at the right time — state changes, secrets, facts land on examination (§153).
3. **Inventory and environment are verbs.** Fewer modal quizzes, more carry/show/wear/combine/give-away/push/lure in the world itself.
4. **The world is lived-in.** NPC routines, barks, gossip, opinions — even when nothing is being solved (§98–106, §164).
5. **Humor from the object, never the narrator.** One wry line per screen maximum (§159–160).
6. **One dense, beautiful place beats three schematic ones.** Density targets per chapter, decoys with the *best* text (§16, §127).
7. **Research integrity is untouched.** `tools/build_chapters.py` provenance checks, `[DOKUMENTERET]` tags, open questions stay open, no invented facts — the pipeline only *gains* checks, never loses one.

---

## 2. Where we actually are today (audit)

The engine is already richer than "4 puzzle types" — but only chapter 01 uses the full toolkit. The repetitiveness you sense is an *authoring* gap amplified by missing affordances.

| Signal | Value across 33 chapters | Reading |
|---|---|---|
| Formal modal puzzles | **74 total** — match 24, order 22, slot 14, route 14 | The dominant activity in almost every chapter |
| Hotspot action verbs used | `say` 33/33, `puzzle` 31/33, `note` 28/33, `goto` 23/33, **`take` 2, `give` 1, `flag` 2** | Object play is nearly absent outside ch 01/33 |
| Conditional `when` branches | 20 total — **16 of them in chapter 01 alone**; 25 chapters have *zero* | State-driven gameplay is unexploited |
| Carried items (`ch.items`) | **3 of 33 chapters** (01, 31, 33) | The pocket is idle |
| NPC `react` / `chatter` | **4 react / 5 chatter of 70 NPCs** | NPCs are mostly talking signposts |
| NPC `routine` | 63 of 70 | Already good — keep |
| Extra scenes (interiors) | 23/33 chapters | Good bones to build on |
| Hotspot `kind` mix | 151 default, 51 `door`, 60 `ambience`, 2 `clue`, 3 `secret` | Decoy layer exists but is thin and rarely authored |
| `goals[]` living objective | 1 chapter (01) | The objective line is static elsewhere |

**What the engine already supports and chapters don't use:** multi-scene `goto`, climb levels (`levels`/`climb`), conditional spot states, `show`/`draw`, `fx` (gust), critter behaviors (flee, goose-follow), conditional `final` gates, `hide` of props, conditional goal text.

**What's genuinely missing from the engine** (added by this plan): wearing, combining, handing over permanently, consumables/degradation, noise + hear, present/absent conditions, time-of-day & weather state, vista/hidden-exit affordances, hint escalation, journal item index + met-NPC gallery + unfinished-goals view.

---

## 3. Engine changes (work packages)

All engine work lands in `docs/engine.js`, `docs/rooms.js`, `tools/build_chapters.py` (validator + schema whitelist), and `docs/chapters/ui.json` (new engine strings — the validator already cross-checks `tr()` keys). Every new JSON field enters a **strict whitelist** in the build so typos fail CI.

### WP-1 — Conditions: grow the one shared grammar

`cond()` today: `has / lacks / flag / noflag / solved / unsolved / met`. Add (§62, §68, §69, §70, §124–125):

| New key | Meaning | Typical use |
|---|---|---|
| `worn` / `not_worn` | a wearable item is worn | "Tag arbejdstøjet på først" — kitchen/coat gates |
| `tod` | current time-of-day matches | pump runs om morgenen |
| `weather` | current weather matches | rain fills the barrel |
| `present` / `absent` | NPC within ~60px of the spot (or in scene) | can't act while carter watches; witness count via two `present` keys |
| `scene` / `not_scene` | current sub-scene | scene-specific refusal lines |

No authoring sugar that hides flags — `introduced_by`, `seen_with` etc. are expressed with existing `flag`s so the build can trace them.

### WP-2 — Actions: the world verbs

`runActions` today: `say, puzzle, note, goto, give(pick-up), take(put-away), flag, climb, fx`. Add:

| Action | Spec | ADOPT |
|---|---|---|
| `wear` / `unwear` | `{wear:"forkle"}` — sets worn state, swaps actor palette piece, toast | §62 |
| `hand_over` | `{hand_over:{item:"regnskab", to:"kirsten", flag:"regnskab-vist", note:"..."}}` — **permanent** removal from pocket + journal fact + optional NPC line | §41, §82, §153 |
| `set_tod` / `set_weather` | `{set_tod:"aften"}` — diegetic only, always triggered by an NPC line, an object or an fx; palette tint via rooms.js | §124–125 |
| `noise` | `{noise:"klokke", at:320}` — sets a transient noise event; NPCs with a matching `hear` react (max 2 hops) | §58, §103 |
| `fx` extensions | `bell, splash, rain_start, rain_stop, lamp_light` alongside existing `gust` | §58, §52 |

Refusal philosophy: a wrong tap must never be dead. Each gated hotspot's last `when` fallback is its *refusal readout* — one oblique line naming the missing precondition ("Han kigger mest på dine hænder. Tomme hænder." for empty_hands-style gates) (§30, §116, §145).

### WP-3 — Items: the pocket becomes an inventory

`ch.items[id]` today: `{name, desc}`. Add optional fields:

| Field | Spec | ADOPT |
|---|---|---|
| `found_at` | one line, shown in Lommebogen pocket tab and as world-spot tooltip | §46, §146 |
| `wearable` | tap offers Tag af / Tag på; `worn` becomes a condition | §62 |
| `consumed_on_use` | auto-removed after the action that spends it | §40 |
| `uses` | degradation-lite: item is removed (or desc swaps) after N spends | §39 |
| `combine` | `{partner:"rebet", result:"reb-klippet", say:[...], flag:"..."}` — 2-item combos, failure strings required | §33 |
| `give_only_to` | list of NPC ids that accept it; all others answer a generic "not mine" | §44 |

Pocket cap lands in **phase 3**: cap 6, overflow drops at feet as re-collectable world spots, build asserts no chapter can require more than 6 concurrent items (no soft-lock), knap never counts (§36). Until then: soft warn toast at 6+.

New affordances are surfaced by the existing smart single tap — **no 9-verb grid** (§25, §27): tapping a hotspot walks Johannes there and the first `when` branch whose `if` holds runs. With the new conditions + items this makes one tap feel like use/open/push/show depending on state, exactly the feedback's "smart single-tap branching".

### WP-4 — NPC life: from signposts to people

NPC fields today: `id, base, name, x, look, dialog, after, routine, react, chatter`. Add:

| Field | Spec | ADOPT |
|---|---|---|
| `bark` | one line on tap, 3s cooldown, no dialog panel — for crowds and named-minor characters | §29, §164 |
| `greeting_by_item` | first greeting variant chosen by a carried item | §85 |
| `introduced_by` | expressed as required `flag` set by the introducing NPC's dialog; validator checks the flag is actually set somewhere | §92 |
| `leave_after` | NPC disappears after first dialog completes (exposition NPC) | §89 |
| `hear` | `{on_noise:"klokke", lines:[...], actions:[...]}` — one hear-handler per chapter max | §103 |
| `follow_if_item` | critter/NPC follows while a specific item is carried (reuse goose-follow logic) | §100, §109 |
| `react[].bark_only` | single-fire world reaction — NPC comments once on a flag/state change, no dialog opens | §105 |
| `overhear` (hotspot `kind:"overhear"`) | ambient two-voice exchange plays once when approached; sets a flag when finished; can't be interrupted | §94 |

Routines stay as-is (63/70 already animated). Patrol *windows* (§79, §98) are authored with existing `routine` + the new `absent`/`present` conditions — no new runtime.

### WP-5 — Rooms & props: state you can see

| Feature | Spec | ADOPT |
|---|---|---|
| `kind:"vista"` | see-only hotspot (loft, window); converts to enterable when its `enterable_if` flag flips, plus an announcement bark so the change is noticed | §9, §75 |
| `kind:"hidden"` | door/exit hotspot with no glow and a smaller tap rect; revealed by proximity, never by a quest marker | §134 |
| `look_stages[]` | 3-stage deep examine on ambience/clue hotspots | §133 |
| lit look variant | `look_lit` on a hotspot + `lit` condition (via tod/flag/lamp fx): two strings, one prop | §52 |
| `landmarks[]` | chapter-level list: 3 named, permanent, lookable landmarks on every exterior | §19 |
| `view_only:true` | a scene with no walkbox: one exit, 4 props, 2s visit — breathing room | §22 |
| anomaly + prop-lies | authoring tags noted in chapter notes; validator just enforces they have authored look text | §20, §23 |
| decoys | `kind:"ambience"` hotspots with authored look text; **decoys must have the best text on the screen** | §16, §127 |

`docs/rooms.js` gains: a `tint` pass for tod/weather (translucent overlay per palette, snow pattern already proves the approach), and — phase 3 — an `fg` occluder layer (§3) and WebAudio ambience loops with one silent room (§138–140). Sound is polish, not a gate: no gameplay ever depends on hearing something (§141's goose honk is rendered as a visual + text bark too).

### WP-6 — Clock & weather (diegetic only)

Per chapter, optional: `clock:{tods:["morgen","aften"], start:"morgen"}` and `weather:{states:["klart","regn"], start:"klart"}`. Transitions happen only through diegetic triggers (an NPC says the rain starts; the church bell marks vespers). **No countdowns, no bars, no fail states** — the only "clock set piece" allowed is a visible bell rope whose ring is itself an action (§107, §120, §121, §68).

### WP-7 — Hints: escalation that respects the player

| Mechanism | Spec |
|---|---|
| Idle nudge | 90s no progress → bystander bark or a short Johannes line (prefer an NPC over the narrator, §117) |
| Idle help | 180s → explicit hint from chapter `hint:{nudge_s, help_s, nudge:[], help:[]}` (per-chapter override) |
| Wander hint | 40 scene transitions without a flag flip → one narrator line (§115) |
| Self-hint | `goals[]` unfinished lines rendered in Lommebogen in Johannes' own voice (§119) |

All timers pause on blur and never fire mid-dialog/puzzle (§150).

### WP-8 — Journal: Lommebogen as a detective's notebook

Today: 2 tabs (items+keepsakes / notes). Evolve to:

1. **Pocket tab** — items with `found_at`, worn indicator, collectible counter (§46, §131, §146).
2. **Noter tab** — existing notes, plus **three distinct styles**: `[DOKUMENTERET]`, `[FORTOLKNING]`, `[ÅBENT SPØRGSMÅL]` — never merged, styled from `ui.json` (§147). Unfinished `goals[]` render on top in Johannes' voice (§119). Contradictions stay as two attributed notes; the build *requires* that any chapter whose notes mention a conflict carries both notes tagged `[ÅBENT SPØRGSMÅL]` (§155).
3. **Møder tab** — met NPCs as color-swatch silhouettes (from their `look` palette) + name + one line (§136).

Facts still land on **discovery**: `note` actions fire from look/examine flows, not from dialogue alone (§153).

### WP-9 — New modal puzzle types: almost none

**Zero new modal types are planned for phase 1–2.** Diversity comes from the world carrying what quizzes used to carry. Two candidates stay in reserve if a chapter truly needs them (phase 3, only with a concrete chapter in hand):

- `phrase` — assemble a multi-token phrase from tokens gathered at three sources (password gates, §81); essentially slot-with-words.
- `weight` — ballast sum-check; can usually be modeled as hotspot logic with flags, so only becomes a modal if it recurs (§57).

The existing 4 types remain the *formal* register — the plan's target mix (below) reduces average modal puzzles per chapter from **2.2 → ~1.5** while total player actions per chapter roughly doubles.

## 4. Rollout: waves, branches, PRs

One branch + one PR per phase, merged to main before the next starts (matching "commit and push as you progress"). Every step ends with `python3 tools/build_chapters.py --check` + `node --check docs/engine.js docs/rooms.js`.

| Phase | Branch | Contents | Chapters touched |
|---|---|---|---|
| 0 | — | This plan committed as `docs/PLAN-DIVERSITY.md` after your approval | — |
| 1 | `engine/world-verbs` | WP-1…WP-8 engine + validator whitelist + ui.json + `--report` mode; **pilot rewrites** to prove the mechanics in-game | **01, 04, 05** |
| 2a | `chapters/birth-1930s` | Wave B | 02, 03, 30 |
| 2b | `chapters/tenant-name` | Wave C | 06, 07, 08 |
| 2c | `chapters/archive-present` | Wave D | 09, 14, 19, 21, 24 |
| 2d | `chapters/foreign-lines` | Wave E | 10, 11, 12 |
| 2e | `chapters/military-state` | Wave F | 13, 15, 20, 22, 23 |
| 2f | `chapters/letters-early-modern` | Wave G | 25, 26, 29, 33 |
| 2g | `chapters/trades-1890s` | Wave H | 16, 17, 18, 27, 28, 31, 32 |
| 3 | `engine/polish` | Pocket cap + drop-at-feet, containers, `fg` occluders, ambience audio, view_only scenes, `phrase`/`weight` if still needed | — |

Phase 1 is deliberately small (3 chapters) so the mechanics get proven on a farm, an island and an archive before the remaining 30 are rewritten.

---

## 5. Chapter walkthrough — all 33, proposed changes each

Legend: **(§n)** = GAME_IDEAS ADOPT line. "Current" is measured from the live `game` blocks on main.

### Wave A — pilots (with phase-1 engine)

#### 01 · En pige på avlsgården — Nybøl, 5. november 1930 · Lorenz/birth line
**Current:** the model chapter — match-puzzle `census`, scenes stuen+laden, 2 NPCs, 4 carried items, 16 when-branches, wind gust fx, `goals[]`, `hide`.
**Proposed:** light touch, it leads the wave. (a) `found_at` on all 4 items (§46); (b) hint timers nudge/help (§114); (c) formalize the landmark triad — brønden, ladegavlen, vej-skiltet (§19); (d) one no-function collectible on the hayloft — a pressed flower in the thatch (§131); (e) one `bark`-only goose in the yard (the engine already honks; §29).
**Stays honest:** census rows remain BSID 108949 exactly as documented.

#### 04 · Hvor sagerne bor — Arkivet, nutiden · archive hub
**Current:** 1 route puzzle (`archive`), Berit, 4 hotspots, no items — the most "quiz in a void" chapter.
**Proposed:** make the shelves physical before the route puzzle opens. (a) a step-stool hotspot that must be climbed (existing `levels`) to *see* the top-shelf siglum that the route puzzle needs (§5, §13); (b) a reading-lamp `lit` variant: the plan sketch is illegible until the lamp swings over it (§52); (c) `read_to` Berit — Johannes reads the search plan aloud before she unlocks the folio aisle (§170); (d) refusals on closed stack doors name what's missing obliquely ("Reolen har stadig sit lås. Nøglen bor hos nogen, der tror, du er færdig med at lede.") (§30); (e) one `kind:"hidden"` shelf-label collectible (§134); (f) decoy boxes with the best look text in the chapter (§16).
**Stays honest:** the route puzzle's archive logic and Berit's lines unchanged.

#### 05 · Kongen af Langø — Langø, Lindelse Nor, 1894–1911 · island/dike line
**Current:** 1 order puzzle (`tidslinjen`), scenes huset, 2 NPCs, 6 props — no state play at all.
**Proposed:** the dike becomes the chapter's spine. (a) **one-way entry**: cross the dike freely; the return opens only after examining the causeway from both sides (`entered_from` + door flag) (§8); (b) **ballast/weight** on the dike cart: 3 ballast stones, one is also wanted as a keepsake-press elsewhere — order matters (§57, §48); (c) **sound chain, 2 hops**: ring the dam bell → the dog howls → the birds leave the dike reeds, revealing the sketch spot (§58); (d) **weather**: rain raises the Nor's water so the rowboat floats only after `set_weather` (diegetic: Marius looks up and says it) (§125); (e) Marius gets a patrol routine between dam and house with `present`-gated talk (§79, §98); (f) landmark triad: diget, det røde tag, den store eg (§19); (g) the tidslinjen order puzzle stays as the chapter's one formal beat.
**Stays honest:** dam-sketch keepsake and the 1894–1911 facts untouched; rain/water behavior is scenery physics, not a documented claim.

### Wave B — the 1930s birth arc + 1940 census

#### 02 · Klokken halv seks om morgenen — Egernsund, 12. januar 1932 · Lorenz/birth line
**Current:** 1 slot puzzle (`register`), scenes hjemmet+kontoret, 4 hotspots, **0 NPCs** — nobody to meet.
**Proposed:** lean into the clock in its title. (a) `clock` tod "før daggry" → "halv seks": the kontoret door is `present`-gated — the foged walks his morning routine and only appears at his desk at half five (§68, §98); (b) the register page must be **shown then handed over**: `hand_over` after he verifies the address, journal keeps the fact, pocket keeps the receipt-slip (§41, §82, §165); (c) a bark-only harbor crowd (2-3 figures, one line each) signals the sleeping village (§29); (d) 3 decoy props with best-in-chapter look text (hjørnebrikken, kaffe koppen, slud udenfor) (§16); (e) slot puzzle `register` stays as the formal beat.
**Stays honest:** register facts unchanged; foged's appearance window is a dramatization, flagged as such in notes.

#### 03 · Tre datoer — Snogbæk, april–juli 1932 · Lorenz/date-conflict line
**Current:** 1 order puzzle (`dates`), Wilhelm Krogh + Retsbudet NPCs, 5 hotspots.
**Proposed:** this is the contradiction chapter — make that its mechanic. (a) Wilhelm gives his account in a **period-biased first version** that a second source then contradicts; both notes land in the journal with attribution, neither resolved (§91, §155, §158); (b) **gossip currency**: two "rygter" from the retsbud are spendable at Wilhelm — consumed on use (§86); (c) the margin-note keepsake must be *found* by examining the fiskehuset bench `look_stages` (§133); (d) weather: a spring shower sends everyone under the roof and unlocks the second account (§125).
**Stays honest:** the three dates remain an open question, exactly as the notes tag them today.

#### 30 · Folketællingen 1940 — Nybøl (læst i nutiden) · census/echo of ch 01
**Current:** match + 2 slots + route, 3 NPCs, scenes arkivet — heaviest formal load in the 30s block.
**Proposed:** mirror chapter 01's inventory play, ten years on. (a) the husstandskort is physically fetched: step-stool climb + cart push in arkivet (§5, §13); (b) rain outside fills the rain barrel — the arkiv caretaker uses it as a pretext for a chat that yields a needed address (§125); (c) Asmus' hens: one `follow_if_item` goose-shaped moment with grain from the yard (§61); (d) one slot puzzle converts to `read_to` the arkivar (husstand match stays) (§170); (e) decoy register drawers with authored look text (§16).
**Stays honest:** 1940 census data and the "læst i nutiden" framing unchanged.

### Wave C — tenant / name arc

#### 06 · Husmændene i Nordenbro — Magleby, 1877–1915 · husmænd line
**Current:** 1 slot puzzle (`dodsdato`), Kresten + Hansine, scenes huset.
**Proposed:** the husmænd barter their way. (a) **swap-pair broker**: Kresten holds the house-number tag Hansine needs, she holds the ladder hook he needs; both refuse until you've met the other — the broker loop is the chapter's mid-game (§56); (b) ladder vista to huset loft: visible from arrival, enterable only after the hook lands (§9, §75) with a bark so the change is noticed (§105); (c) the baptism copy is **shown in sequence** to both, each `hand_over` writes a journal fact (§41, §82); (d) Kresten blocks the door while idle — lured by the hen-feed errand (§101); (e) slot puzzle `dodsdato` stays.
**Stays honest:** dødsdato range and baptism facts untouched.

#### 07 · Tolv børn og et navn — Dalsgård, Rinkenæs, 1895 · name-variants line
**Current:** 1 match puzzle (`soeskende`), Paula/Laue + Edvard, scenes stuen.
**Proposed:** twelve children as texture, not twelve dialogs. (a) the children are **bark-only crowd** (name + one line each); the *four* real interactions are found by examining toys, shoes and the photo, not by talking (§29, §16); (b) the 1895 photograph is a **3-stage deep examine**: faces → ages → the name written on the mount (§133); (c) Edvard Hammer Gedde only opens up after **Paula vouches for you** (flag from her dialog; validator-checked) (§92); (d) one child follows you while you hold the biscuit tin — `follow_if_item`, occupies no pocket slot but is part of the world (§100); (e) match puzzle `soeskende` stays as the formal beat.
**Stays honest:** sibling list and the name-variant question stay open.

#### 08 · Forpagteren på Vosnæsgaard — Skødstrup, 1792 → nutiden · tenancy/name line
**Current:** 1 order puzzle (`navnets-rejse`), Claus Gaardsted + Kirsten Marie, scenes herregården.
**Proposed:** documents as the verb system. (a) three documents (forpagt → køb → auktion) must be **shown in sequence**, each shown copy is handed over permanently and writes its journal fact — pocket drains as knowledge grows (§41, §82); (b) **authority gate**: Kirsten only receives you after Claus introduces you (§92, §166); (c) Claus walks a herregård patrol; some topics are only askable where he stands (§98 + `present`); (d) spisekammeret is a `view_only` breathing-room scene (§22); (e) one prop that lies about its function — the "vase" that is actually a doorstop, corrected on examine (§20); (f) order puzzle `navnets-rejse` stays.
**Stays honest:** Gaardsted baptism 1792 and the name's documented journey unchanged.

### Wave D — present-day archives (rebalance the heaviest formal chapters)

#### 09 · Træets dybeste gren — Arkivet, kilder 1249–1897 · source-criticism line
**Current:** 1 match puzzle (`hvad-beviser-hvad`), Berit, 6 hotspots — pure evidence-board.
**Proposed:** earn the evidence board. (a) the lensbrev is **illegible until lit** — the lamp `lit` variant (§52); (b) the folio is **locked from the wrong side**: you see the lever through the shelf gap and hook it with binding wire found in the reading room (§83); (c) a 3-swap chain to assemble the comparison set (pry plank → key → folio) before the match opens (§47); (d) decoy protokoller with the best look text, one is an `anomaly` (misplaced volume) that is the tell for the real shelf (§16, §23); (e) match `hvad-beviser-hvad` stays as the chapter's crown — but now it's the *payoff*, not the whole chapter.
**Stays honest:** Kleist lensbrev 1477 and the hvad-beviser-hvad logic unchanged.

#### 14 · Admiralens oldebarn — Arkivet, slægtsbogen · source-criticism line
**Current:** order + match, Berit, 5 hotspots.
**Proposed:** (a) slægtsbogen sits on the **high shelf**: stool climb + lamp tilt to read the spine (§5, §52); (b) refusal ladder on the closed cabinet: three oblique lines, each naming one missing precondition (§30, §116); (c) one decoy book whose look text is the best in the room ("…trykt 1869, aldrig udlånt") (§16, §20); (d) Berit gets 2 chatter lines and a single-fire `bark_only` react when the stool is placed (§105); (e) order+match stay, trimmed intro.
**Stays honest:** Køge Bugts admiralen identification logic unchanged.

#### 19 · Dåben i Fredrikstad — juni 1778 (læst i nutiden) · Fredrikstad line
**Current:** route + order + match (3 puzzles), Berit — the formal maximum.
**Proposed:** convert `order` into the world. (a) the folio aisle opens on a **three-token phrase** assembled from three notes/clerks (reserve `phrase` modal only if flags feel flat; phase-1 fallback: three `flag` tokens checked at the door) (§81); (b) side 440 must be **read aloud to Berit** before she accepts the citation (§170); (c) route + match stay; total modal load drops 3 → 2; (d) a `hidden` shelf gap collectible (a pressed maple leaf from a previous reader) (§134, §131).
**Stays honest:** side 440 juni 1778 citation and kilderke Note unchanged.

#### 21 · Stamtavlen og brevet — Arkivet, 1782–1913 · letter-trail line
**Current:** match + order + route, Berit.
**Proposed:** the brev gets a physical hunt. (a) the letter is **hidden behind the mounted stamtavle** — `kind:"hidden"` exit behind scenery, no marker (§134); (b) **overheard** archivists: approaching the work table plays a two-voice exchange that names the brevbog's shelf before any dialog can (§94); (c) tre-udsigter route stays; kaeden match stays; brevjagten becomes the environmental spine; (d) landmark triad for the reading room (globus, protokolreolen, vinduet) (§19).
**Stays honest:** stamtavle 1882 and letter facts unchanged.

#### 24 · Udnævnt efter døden — København/Fredrikstad/Augustenborg · military-papers line
**Current:** order + match + route, Berit.
**Proposed:** authority is the lock. (a) only the arkivar may pull the Salomon protokol — and only after you've been **vouched for** by the reading-room regular (§166, §92); (b) a **wrong-side lever** on the protokol cabinet — hook with wire (§83); (c) navnevarianter match + krigersporet route stay; (d) the udnavnelsen document is read aloud before the final routing (§170); (e) two bark-only reading-room regulars (§29).
**Stays honest:** udnavnelsen 1809 facts and the name-variant logic unchanged.

### Wave E — foreign lines

#### 10 · En underskrift fra St. Croix — Slob station, 1915–1922 · West Indies line
**Current:** 1 match (`kilderne-til-slob`), Eduard + Wilson, scenes stationen.
**Proposed:** (a) **rain season gate**: the cistern overflow uncovers the signatur stone only after `set_weather` (diegetic: the station bell + Wilson's line) (§125, §168-lite); (b) a **bark-only workers crowd** of 3 with period-appropriate lines; real dialog found by examining the pressing boards, not talking (§29, §16); (c) **collectible insects** — 3 specimen vials, no function, journal counts them (§131); (d) Eduard is `introduced_by` Wilson (§92); (e) match `kilderne-til-slob` stays.
**Stays honest:** Herald 1918 signatur and station facts unchanged; rain timing is dramatized scenery, noted as such.

#### 11 · Junglejorden i Misiones — Eldorado, 1923–1954 · Argentina line
**Current:** order + match, 2 NPCs, scenes kontoret.
**Proposed:** (a) **one-way entry** into the plantage path: exit opens only after the mate-errand inside (§8); (b) **barter-only** at the almacén: no coins, curiosities earned by talking; 3 real goods, 6 decoy stock items with better text (§126, §127); (c) the milepael order puzzle stays; tre-spor match stays; (d) a **bird-call navigation** moment: the tucan's call rendered as text bark + directional fx marks the trail fork (§141); (e) weather: a downpour closes the jungle path until the sky clears (§125).
**Stays honest:** Eldorado grundsten 1932 and land facts unchanged.

#### 12 · Forfatteren og diamantminen — Kimberley (skematisk), 1846–1934 · South Africa line
**Current:** order + route, Otto Arends, 7 props — already marked "skematisk".
**Proposed:** (a) keep the schematic honesty: build gets an explicit `schematic:true` chapter flag that lowers density targets instead of faking a city (§16 exception); (b) **rumor currency**: Arends trades two rumors from the bookshops; consumed on use (§86); (c) fra-generallen order + ruten route stay; (d) the stamtavle page is a deep-examine 3 stages (§133); (e) two bark-only diggers at the mine mouth (§29).
**Stays honest:** Arends stamtavle 1934 provenance unchanged; schematic framing stays visible.

### Wave F — military / state arc

#### 13 · Dommen efter kapitulationen — København, 1806–1817 · officer line
**Current:** order + match, 2 NPCs, scenes kommissionen.
**Proposed:** (a) **witness count**: the commission announcement only happens with 3+ people present (`present` x2 + you) (§70); (b) the orderly has a **patrol window** between rooms; papirsporet's last leg is only walkable while he's away (§79, §69); (c) Bielefeldt's first answer is **wrong in a period-appropriate way** — corrected by the protokol, both notes kept (§91, §158); (d) order + match stay; (e) one joke: the commission inkstand that is actually a paperweight (§20, §160).
**Stays honest:** dommen 16. november 1808 unchanged.

#### 15 · Korttegnernes slægt — Havnen/tegnehuset, 1740–1829 · cartographer line
**Current:** 1 match (`generationerne`), 2 NPCs, scenes tegnehuset.
**Proposed:** (a) the **composing-stick-like trade tool**: the mapper's skalpellinje — dual use: pries the plan drawer *and* measures the window niche once (§38, §169); (b) a **patrol window** on the havenarbejder blocking the plan-chest aisle (§79); (c) planen-fredrikstad 1793 must be **carried with both hands** — pockets effectively closed until it's delivered (`empty_hands`-style gate) (§80); (d) match `generationerne` stays; (e) landmark triad: kranen, den gule tegnehusgavl, masten (§19).
**Stays honest:** Fredrikstad plan 1793 provenance unchanged.

#### 20 · Kaptajnen ved Kronens Regiment — Helsingør, 1778–1843 · officer line
**Current:** order + match, 3 NPCs.
**Proposed:** (a) **wear-the-thing**: the regiment coat must be worn to be admitted to the regimentsskriveren — borrowed, worn, returned (§62); (b) a **diegetic bell clock** at kasernegården: visible, ringable, never punishing — the skriver leaves his desk when the bell rings, returns after (§120-lite, §107); (c) broedrenes-roller match stays; karrieren order stays; (d) a bark-only gongemaker crowd of 2 (§29); (e) refusal lines name rank, not "locked" ("Skriveren tager ikke imod folk uden jacket.") (§30).
**Stays honest:** kalenderen 1829 and career facts unchanged.

#### 22 · Husstanden i 1801 — Fredrikstad, 1. februar 1801 · census line
**Current:** order + match + route, 4 NPCs — richest cast, zero items.
**Proposed:** walk the teller's beat. (a) tællemandens-rute route stays but is now physically walked *with* him: his `routine` is readable and learnable (§98, §104); (b) the baptismer must be **read aloud** to Øllegaard fischer — literacy is social (§170); (c) fravaerendene match stays; (d) one **swap-pair** between the two Øllegaards' households (a borrowed key for a copied line) (§56); (e) two bark-only neighbors and the goose that hisses at the teller (§29, §61); (f) weather: February sleet drives the teller indoors at midday — a tod gate (§125, §68).
**Stays honest:** folketællingen 1801 numbers unchanged.

#### 23 · Kaptajnens søn — Fredensborg→Vordingborg→Herlufmagle, 1808–1864 · officer line
**Current:** order + match + route, 3 NPCs.
**Proposed:** (a) the **tiendekommission skriver** is an authority gate: receives you only with the Fredensborg attestation flag (§166); (b) a **swap-pair** between two Herlufmagle tenants (§56); (c) oringe-ruten route stays; karrieren order stays; kilderne match stays; (d) danske-jurister opslaget becomes a 3-stage deep examine (§133); (e) a bark-only coachman who names the three stops in one line — orientation by gossip (§29, §19).
**Stays honest:** career and source facts unchanged.

### Wave G — letters / early modern

#### 25 · Revisionskontoret i Bangkok — Bangkok/Kobe, 1900–1931 · global line
**Current:** match + order + slot + route (4 puzzles), 3 NPCs, scenes kontoret.
**Proposed:** (a) **heat tod shift**: midday palette swap closes the veranda; the directory lookup moves indoors (§124, §68); (b) Boon Jankit `follow_if_item` while you carry the directory — wants to see the Kobe entry (§100); (c) kobe-slot stays; kontor-match stays; karriere order stays; dato-routing route stays — but each puzzle is now *entered* through a physical fetch (drawer, ladder, fan) (§5); (d) two bark-only clerks (§29); (e) one decoy directory volume with the best look text (§16, §127).
**Stays honest:** directory 1912 facts unchanged.

#### 26 · Brevene fra 1657 — Møn/Kurland (læst i nutiden) · Gedde 17th-c line
**Current:** order + match + slot + route (4 puzzles), 3 NPCs, scenes boligen.
**Proposed:** (a) letters must be **read aloud to the kommandant** — literacy as office (§170); (b) the brevbogen is **handed over** after showing, journal keeps the excerpt (§41, §153); (c) grammatik-slot stays; kurland route stays; brev order stays; folio-match stays — but slot load drops one via the read_to conversion (§170); (d) physical scraps as decoys — torn corners, wax bits — never fake facts (§16, honesty rule); (e) Charlotte von Geidem `introduced_by` Knud (§92).
**Stays honest:** brevbog 1657 contents unchanged; all "facts" remain the documented letters.

#### 29 · Matriklen fra 1665 — Magleby, Langeland (læst i nutiden) · land-records line
**Current:** match + order + slot + route, 3 NPCs, scenes arkivet.
**Proposed:** (a) the matrikel is the **administrative object as key** — a folio number from it opens the protokol drawer (§165); (b) the three 1665 farmers give **contradicting readings**, all kept, attributed, unresolved (§91, §155); (c) tn-slot stays; aarene order stays; spor route stays; kilde match stays; (d) a **wrong-side lever** on the protokol cabinet, hooked with archivist wire (§83); (e) Lauridz' gård becomes a `vista` scene: visible across the reading room, enterable only in the chapter's final beat (§9).
**Stays honest:** matriklen 1665 numbers unchanged.

#### 33 · Skiftet i Tønsberg — Tønsberg, efteråret 1790 · Norway line
**Current:** match + order, Øllegaard Giedde + Ola, 1 item (`ark`), flag/take verbs present — already partially physical.
**Proposed:** (a) the skifteregister is **shown in sequence** to the skiftefoged and the heirs — each showing is a `hand_over` + journal fact (§41, §82); (b) the deed's **seal changes on look**: illegible until examined under the window light (§35, §52); (c) Ola the seiler gets 2 more **barks + one rumor** about the Tønsberg fair (§29, §86); (d) heirs match stays; kronologi order stays; (e) a `hidden` crawlspace behind the kontoret shelves with one collectible (§134, §131); (f) landmark triad: havnen, kirkespiret, skiftekontorets grønne dør (§19).
**Stays honest:** skifteregistret Tønsberg 1790 and heir list unchanged.

### Wave H — trades, 1890s and late additions

#### 16 · Typografen fra København — København/Slagelse, 1857–1932 · printer line
**Current:** match + order, 3 NPCs, scenes værksted.
**Proposed:** printing as a material state chain. (a) **material state chain**: set type → ink the plate → pull the impression — three flagged states, one prop each (§49); (b) the **composing stick** is the dual-use trade tool: sets type and, once, pries the type cabinet's stuck drawer (§169, §38); (c) rolle match stays; aages-vej order stays; (d) Lovisa is `introduced_by` Jørgen Anton (§92); (e) a bark-only apprentice and the paper-delivery boy (§29); (f) one joke: the galley that is also the lunch table (§20, §160).
**Stays honest:** Sankt Johannes 1886 print facts unchanged.

#### 17 · Sognefogederne i Fuglslev — Fuglslev, ca. 1755–1922 · foged line
**Current:** order + slot, 3 NPCs, scenes stuen.
**Proposed:** authority across generations. (a) **authority chain**: the 1718 slot-token is only released by the *sognefoged's* widow after the churchwarden vouches (§166, §92); (b) **feed-the-goose**: grain → goose follows → must be penned before it wrecks the parsonage bed — the pen gate opens the stuen loft where husstand-1801 sits (§61); (c) fire-generationer order stays; sporet-til-1718 slot stays; (d) three bark-only villagers (§29); (e) a `vista` on the parish church tower that converts after the pen beat (§9).
**Stays honest:** husstand 1801 and foged lineage unchanged.

#### 18 · Fra møllen til Silkeborg — Hoven/Silkeborg, 1834–1931 · mill line
**Current:** order + slot, 3 NPCs, scenes huset.
**Proposed:** water is the puzzle. (a) the **sluice key** is the trade tool — dual use: opens the sluice and, once, the ticket drawer (§169, §38); (b) **drain/level puzzle**: block the sluice to raise the millrace enough to float the pram to the far bank where karens dato's folio sits (§60); (c) hede-linjen order stays; karens-dato slot stays; (d) silkeborg doeb entry is read aloud to Hulda (§170); (e) Mads walks a mill patrol; the millstone noise is the diegetic clock (§98, §140).
**Stays honest:** Silkeborg doeb 1931 facts unchanged.

#### 27 · To sæt årstal — Tyrstig/St. Croix/Eldorado (læst i nutiden) · cross-check line
**Current:** match + order + slot + route (4 puzzles), 3 NPCs, scenes storstuen.
**Proposed:** (a) archive physicality front-loaded: cart push, step-stool, lamp-tilt before each modal opens (§5, §52); (b) Vitta's account is **wrong in a period-appropriate way**, corrected by the 1944 register, both notes kept (§158, §91); (c) kilder match + karriere order + trap slot + afgoerelse route stay, but slot count drops by one via a read_to conversion (§170); (d) one decoy carton with the best look text (§16).
**Stays honest:** the two year-sets remain a preserved contradiction — no resolution invented.

#### 28 · To Frederik Ejler — Rigsarkivet (læst i nutiden) · source-criticism line
**Current:** match + 2 slots + route, 3 NPCs, scenes studien.
**Proposed:** (a) the protokol cabinet gets a **wrong-side lever** + wire (§83); (b) the arkivar is overheard naming the PHT 1913 shelf — ambient exchange, not dialog (§94); (c) decoy protokoller with the best look text; one is the `anomaly` (§16, §23); (d) alder slot + knud slot stay; adskillelsen match stays; protokol route stays; (e) the 1913 kildekritik note becomes a 3-stage deep examine on the shelf card (§133).
**Stays honest:** PHT 1913 kildekritik unchanged; the two Frederik Ejler stay distinct.

#### 31 · Kommissærens datter — Viborggaard, januar 1893 · 1890s manor line
**Current:** match + order + slot, Charlotte + Ida, 1 item (`ark`), 3 when-branches — already halfway.
**Proposed:** (a) Ida becomes `follow_if_item` on the ark — she wants to see it carried to the oringe (§100); (b) the oringe is a `vista` until Charlotte's key flag flips (§9, §75); (c) hof-og-statskalenderen 1847 is **read aloud** to Charlotte before the oringe slot opens (§170); (d) kalender match + livslinjen order + oringe slot stay; (e) one collectible: a pressed violet in the kalender's binding (§131).
**Stays honest:** Møller/1893 facts unchanged.

#### 32 · Smeden og gårdkøbet — Fuglslev, 1790–1803 · smith line
**Current:** match + slot + route, Peder + skriver, scenes smedjen, 1 when-branch.
**Proposed:** the smith does the work. (a) **delegate puzzle**: you create the conditions (coal carried, bellows flagged, deed shown); the smith performs the mend — journal records it as *his* act (§64); (b) soeholt skifteuddrag is **shown in sequence**: skriver → Peder → herredsfoged, each a `hand_over` + fact (§41, §82); (c) skiftet match + koebet slot + ruten route stay; (d) the bellows is the diegetic clock: pumped three times, never timed (§120-lite); (e) two bark-only farmhands arguing about the deed's seal (§29, §35).
**Stays honest:** Soeholt G297 skifte facts unchanged.

---

## 6. Authoring rules (every chapter, every wave)

1. **Place before plot:** the first gate only opens after ≥1 pure look interaction; intro lines already carry arrival (§163).
2. **Everything answers:** every non-enterable structure has authored look text — build warns on missing look, fails after two waves (§2, §17, §132).
3. **Decoy ratio:** ≥30% of a chapter's hotspots are ambience/decoys, and the decoys have the best text (§16, §127). Exteriors ≥8 interactive+decoy spots, interiors ≥5.
4. **Landmark triad** on every exterior (§19); one **mood-only vista or view_only room** per 2–3 chapters (§22, §156); one **optional secret** per chapter (§134).
5. **One joke per screen, max; humor from the object** (§159–160). No narrator asides.
6. **Refusals teach:** every gate has an oblique missing-precondition line (§30, §116); wrong-verb taps hint at the live target (§31).
7. **One trade tool with two uses** wherever the period supports it (§169, §38).
8. **Named minor characters:** ≥2 per chapter, name + one opinion, checked against the privacy list (§164).
9. **Facts land on discovery**, notes keep `[DOKUMENTERET]` / `[FORTOLKNING]` / `[ÅBENT SPØRGSMÅL]` attribution (§147, §153–155).
10. **Period documents are keys**, not generic locks (§165).

## 7. What we do NOT import

- Death, unwinnable states, punishing timers — clocks are diegetic and never fail the player (§107, §113, §120–121).
- Pixel hunting without visual feedback — every hidden thing still glows on proximity or answers on examine.
- A 9-verb grid — the smart single tap + state branches carries affordances (§25, §27).
- **Resolving any open question in `sloev/tree`**: biological father, date conflicts, kinship claims stay open and attributed (§155, §157).
- Fake "facts" as decoy text — decoys are scenery, weather and objects, never pseudo-documents.
- Currency economies beyond barter/rumor where the period had none (§126).

## 8. Pipeline & validation changes (`tools/build_chapters.py`)

| Check | Severity | ADOPT |
|---|---|---|
| Strict field whitelist for all new WP fields (typos fail CI) | fail | — |
| Unknown puzzle/hotspot/NPC/item references (existing, extended to new fields: `combine.result`, `hand_over.item`, `wear`, `hear.on_noise`) | fail | — |
| Scene graph: every scene reachable, every scene has an exit back unless `one_way` declared | fail | §113 |
| No chapter requires >6 concurrent items (pocket-cap safety, phase 3) | fail | §36 |
| `assert` lines in game JSON: `{requires:{item|flag|solved}, before:<hotspot|puzzle>}` ordering contracts (dual-use tools, swap pairs, chains) | fail | §149, §65 |
| Exterior `landmarks[]` ≥3 | warn → fail | §19 |
| Decoy ratio ≥30% + every decoy has authored look text | warn → fail | §16 |
| Every NPC ≥2 chatter lines; ≥1 bark-only presence in crowd scenes | warn | §29 |
| Notes mention a conflict → both `[ÅBENT SPØRGSMÅL]` notes exist | fail | §155 |
| Density report: `--report` prints per-chapter matrix (puzzle types, verbs, decoys, items, react/chatter, when-branches) for wave reviews | — | §21 |

`ui.json` gains all new engine strings; the existing ui-coverage check already fails if a `tr()` key is missing.

## 9. Risks & compatibility

- **Save blobs:** new state (`worn`, `tod`, `weather`, `noise`, met-silhouettes) defaults safely absent — old saves load unchanged.
- **Strict whitelist lands with phase 1** and is run against all 33 chapters before merge, so nothing breaks mid-wave.
- **Authoring cost:** decoy text and refusals add real prose per chapter; waves are sized 3–7 chapters precisely so each PR stays reviewable.
- **No automated play-through exists** — validation rests on the build checks plus your manual smoke test of each wave in the browser; the `--report` matrix is the review surface.
- **Research honesty is load-bearing:** every "weather/tod/NPC window" dramatization is scenery-level and marked in chapter notes; no documented fact is bent to fit a mechanic.

## 10. Next steps once you approve

1. Commit this plan as `docs/PLAN-DIVERSITY.md` (pushed to main).
2. Open `engine/world-verbs`, implement WP-1…WP-8 + validator whitelist + ui.json; run checks; push; PR.
3. Pilot rewrites 01 / 04 / 05 on the same branch; push; PR; you smoke-test in browser.
4. On your go-ahead, proceed wave by wave (2a → 2g), one PR each, always merged before the next starts.


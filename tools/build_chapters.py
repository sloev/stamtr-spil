#!/usr/bin/env python3
"""SPOR chapter pipeline.

Turns docs/chapters/*.md (+ the interface text in docs/chapters/ui.json) into docs/content.js.

Usage:
  python3 tools/build_chapters.py            # validate + regenerate docs/content.js
  python3 tools/build_chapters.py --check    # validate only (CI)
  python3 tools/build_chapters.py --new "slug" --order 5   # scaffold a new chapter md

Pipeline: copy docs/chapters/TEMPLATE.md -> fill research + game JSON ->
run this script -> chapter appears in the game's chapter select.
Validation enforces the historical-integrity rules (no invented resolutions,
no definitive father claims outside family-attribution wording).
"""

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS_DIR = ROOT / "docs" / "chapters"
CONTENT_FILE = ROOT / "docs" / "content.js"

REQUIRED_SECTIONS = [
    "## Research basis",
    "## What the player can learn",
    "## Required conclusion",
    "## Historical and visual boundaries",
    "## Open research question",
]

ALLOWED_ROOMS = {"farm", "street", "coast", "archive", "lango", "nordenbro", "dalsgaard"}
# Interior rooms, used by a chapter's "scenes" (buildings you can enter).
ALLOWED_INTERIORS = {"parlour", "barn", "birthroom", "office", "fishhouse", "archive",
                     "langohouse", "husmandshus", "storstue"}
EXTERIOR_ROOMS = {"farm", "street", "coast", "lango", "nordenbro", "dalsgaard"}
ALLOWED_CRITTERS = {"hen", "cat", "dog", "horse", "cow", "sheep", "goose"}
ALLOWED_SPOT_KINDS = {"clue", "ambience", "door", "secret", "vista", "hidden", "overhear"}   # secret/hidden: no marker
ACTION_KEYS = {"say", "puzzle", "note", "goto", "give", "take", "flag", "climb", "fx",
               "wear", "unwear", "hand_over", "set_tod", "set_weather", "noise", "use_up"}
COND_KEYS = {"has", "lacks", "flag", "noflag", "solved", "unsolved", "met",
             "worn", "not_worn", "tod", "weather", "present", "absent", "witness",
             "scene", "not_scene", "empty_hands"}
ALLOWED_ICONS = {"knap", "stige", "ark", "sten", "aeg", "traad"}   # pixel icons in docs/engine/story.js ICONS
ALLOWED_FX = {"gust", "bell", "splash"}
ATMOS_KINDS = {"tint", "rain"}   # visual presets for clock.styles / weather.styles
ITEM_KEYS = {"name", "desc", "found_at", "wearable", "combine", "give_only_to", "uses", "consumed_on_use"}
HOTSPOT_KEYS = {"id", "x", "label", "prompt", "actions", "kind", "when", "draw", "show",
                "level", "look_stages", "collectible"}
WHEN_KEYS = {"if", "actions", "prompt", "collectible", "look_stages"}
CHAPTER_KEYS = {"id", "order", "title", "place", "date", "room", "worldWidth", "objective", "intro",
                "epilogue", "conclusion", "keepsake", "notes", "npcs", "props", "hotspots", "puzzles",
                "final", "critters", "scenes", "button", "items", "goals", "hide",
                "clock", "weather", "hint", "landmarks", "schematic"}
SCENE_KEYS = {"title", "room", "worldWidth", "hotspots", "critters", "hide", "levels", "npcs", "props",
              "one_way", "view_only"}
NPC_KEYS = {"id", "base", "name", "x", "look", "dialog", "after", "routine", "react", "chatter",
            "bark", "greeting_by_item", "leave_after", "hear", "follow_if_item"}
ALLOWED_ROUTINE_STEPS = {"walk", "wait", "anim", "face"}
ALLOWED_ANIMS = {"work", "write", "reach"}
ALLOWED_PUZZLE_TYPES = {"match", "order", "slot", "route"}
ALLOWED_NPC_BASES = {"woman", "man", "elder", "oldman", "soldier", "maid",
                     "officer", "tropic", "gentry", "lady", "printer", "foged", "worker", "jurist", "frue"}
ALLOWED_PROPS = {"sign", "fence", "well", "cart", "table", "crate", "boat", "net",
                 "lampdesk", "drawers", "papers", "bush", "stones", "tree"}
HONESTY_WORDS = ["uafklaret", "uopklaret", "forbliver åben", "forbliver uafklaret", "forbliver open"]

# A definitive father claim: "X er/var ... far" without provenance wording.
CLAIM_RE = re.compile(
    r"\b(?:sophus|wilhelm|else)\b[^.!?\n]{0,80}?\b(?:er|var|som)\b[^.!?\n]{0,40}?"
    r"\b(?:biologisk(?:e)?\s+)?far(?:en|)?\b",
    re.IGNORECASE,
)
PROVENANCE_RE = re.compile(
    r"familie|hypotese|ikke bevis|familieoplysning|registreret|juridisk|føres|ført|registreres",
    re.IGNORECASE,
)

UI_FILE = CHAPTERS_DIR / "ui.json"    # every interface string the engine shows
ENGINE_DIR = ROOT / "docs" / "engine"       # the engine modules (docs/engine/*.js)


def load_ui() -> dict:
    """Read docs/chapters/ui.json and check it covers every tr('key') in the engine."""
    try:
        ui = json.loads(UI_FILE.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        fail(f"ui.json: {e}")
    if not isinstance(ui, dict) or not all(isinstance(v, str) and v.strip() for v in ui.values()):
        fail("ui.json must be an object of non-empty strings")
    src = "\n".join(f.read_text(encoding="utf-8") for f in sorted(ENGINE_DIR.glob("*.js")))
    used = set(re.findall(r"\btr\('(\w+)'", src))
    missing = sorted(used - set(ui))
    if missing:
        fail(f"ui.json is missing keys used by the engine: {missing}")
    unused = sorted(set(ui) - used)
    if unused:
        warn(f"ui.json keys not used by the engine: {unused}")
    return ui


def fail(msg: str) -> None:
    print(f"  ✗ {msg}")
    sys.exit(1)


def warn(msg: str) -> None:
    print(f"  ⚠ {msg}")


def _check_atmos(where: str, cfg: dict) -> None:
    for st_name, st in (cfg.get("styles") or {}).items():
        if not isinstance(st, dict) or st.get("kind") not in ATMOS_KINDS:
            fail(f"{where}: style '{st_name}' needs kind in {sorted(ATMOS_KINDS)}")
        if "color" in st and not isinstance(st["color"], str):
            fail(f"{where}: style '{st_name}' color must be a string")


def chapter_files() -> list[Path]:
    files = sorted(p for p in CHAPTERS_DIR.glob("*.md") if p.name != "TEMPLATE.md")
    out = []
    for p in files:
        text = p.read_text(encoding="utf-8")
        if "```game" not in text:
            continue  # research-only docs (e.g. lorenz-1932.md)
        out.append(p)
    return out


def parse_chapter(path: Path) -> dict:
    name = path.name
    text = path.read_text(encoding="utf-8")

    for sec in REQUIRED_SECTIONS:
        if sec not in text:
            fail(f"{name}: missing required section '{sec}'")

    m = re.search(r"```game\s*(\{.*?\})\s*```", text, re.DOTALL)
    if not m:
        fail(f"{name}: no ```game JSON block found")
    try:
        data = json.loads(m.group(1))
    except json.JSONDecodeError as e:
        fail(f"{name}: game JSON does not parse: {e}")

    # ---- identity ----
    for key in ("id", "order", "title", "place", "date", "room", "intro", "epilogue", "conclusion"):
        if key not in data:
            fail(f"{name}: game data missing key '{key}'")
    if not re.fullmatch(r"ch\d{2}", str(data["id"])):
        warn(f"{name}: id '{data['id']}' does not match chNN")
    if not isinstance(data["order"], int):
        fail(f"{name}: order must be an integer")
    if data["room"] not in ALLOWED_ROOMS:
        fail(f"{name}: room '{data['room']}' not in {sorted(ALLOWED_ROOMS)}")
    if not data["title"].strip() or not data["conclusion"].strip():
        fail(f"{name}: title/conclusion must be non-empty")

    # ---- strict schema: unknown keys are typos and fail CI ----
    unknown = set(data) - (CHAPTER_KEYS | SCENE_KEYS)
    if unknown:
        fail(f"{name}: unknown top-level game key(s) {sorted(unknown)}")
    tods = None
    if "clock" in data:
        ck = data["clock"]
        if not isinstance(ck, dict) or not isinstance(ck.get("tods"), list) or not ck["tods"]:
            fail(f"{name}: 'clock' needs tods, e.g. [\"morgen\", \"aften\"]")
        tods = ck["tods"]
        if "start" in ck and ck["start"] not in tods:
            fail(f"{name}: clock.start '{ck['start']}' is not in tods {tods}")
        _check_atmos(f"{name} clock", ck)
    wx_states = None
    if "weather" in data:
        wx = data["weather"]
        if not isinstance(wx, dict) or not isinstance(wx.get("states"), list) or not wx["states"]:
            fail(f"{name}: 'weather' needs states, e.g. [\"klart\", \"regn\"]")
        wx_states = wx["states"]
        if "start" in wx and wx["start"] not in wx_states:
            fail(f"{name}: weather.start '{wx['start']}' is not in states {wx_states}")
        _check_atmos(f"{name} weather", wx)
    if "hint" in data:
        h = data["hint"]
        if not isinstance(h, dict) or set(h) - {"nudge_s", "help_s", "nudge", "help", "wander"}:
            fail(f"{name}: 'hint' may only use nudge_s/help_s/nudge/help/wander")
        for k in ("nudge", "help", "wander"):
            if k in h and (not isinstance(h[k], list) or not all(isinstance(x, str) and x for x in h[k])):
                fail(f"{name}: hint.{k} must be a list of lines")
        for k in ("nudge_s", "help_s"):
            if k in h and not isinstance(h[k], (int, float)):
                fail(f"{name}: hint.{k} must be a number of seconds")

    # ---- honesty rules ----
    # Only chapters that actually leave a question open must say so in the conclusion.
    m_open = re.search(r"## Open research question\s*\n(.+?)(?=\n## |\n```|\Z)", text, re.DOTALL)
    open_section = (m_open.group(1) if m_open else "").strip().lower()
    has_open_question = not open_section.startswith(("none", "ingen"))
    low = data["conclusion"].lower()
    if has_open_question and not any(w in low for w in HONESTY_WORDS):
        fail(f"{name}: conclusion does not state that the question stays open "
             f"(needs one of {HONESTY_WORDS})")

    # claim check across all player-facing strings
    def strings_of(obj):
        if isinstance(obj, str):
            yield obj
        elif isinstance(obj, dict):
            for v in obj.values():
                yield from strings_of(v)
        elif isinstance(obj, list):
            for v in obj:
                yield from strings_of(v)

    for s in strings_of(data):
        if CLAIM_RE.search(s) and not PROVENANCE_RE.search(s):
            fail(f"{name}: definitive father claim without provenance wording:\n      «{s[:120]}…»")

    # ---- scenes: the main location plus enterable interiors ----
    puzzle_ids = set(data.get("puzzles", {}).keys())
    scenes = data.get("scenes", {})
    if not isinstance(scenes, dict) or "main" in scenes:
        fail(f"{name}: 'scenes' must be an object of interiors (the id 'main' is reserved)")
    for sid, sc in scenes.items():
        if not re.fullmatch(r"[a-z][a-z0-9-]*", sid):
            fail(f"{name}: scene id '{sid}' must be lowercase a-z/0-9/-")
        if sc.get("room") not in ALLOWED_INTERIORS:
            fail(f"{name}: scene '{sid}' room '{sc.get('room')}' not in {sorted(ALLOWED_INTERIORS)}")
        if not isinstance(sc.get("worldWidth"), int) or not 160 <= sc["worldWidth"] <= 1200:
            fail(f"{name}: scene '{sid}' needs an integer worldWidth 160..1200")
        if not sc.get("title"):
            fail(f"{name}: scene '{sid}' needs a title")
    scene_ids = {"main"} | set(scenes)
    all_ids = set()
    gotos = []
    conds = []      # (where, owner, condition) — checked once every id is known
    gives, flags_set = set(), set()
    items = data.get("items", {})
    noises = set()
    hears = []      # (where, npc_id, hear) — on_noise checked once all noises are known
    npc_ids = {n["id"] for _, sc in [("main", data)] + list(scenes.items()) for n in sc.get("npcs", [])}

    def check_actions(where, owner, acts, sc, gotos):
        for i, a in enumerate(acts):
            if not isinstance(a, dict) or not set(a) & ACTION_KEYS:
                fail(f"{where}: '{owner}' has an action that is not one of {sorted(ACTION_KEYS)}")
            if "puzzle" in a and a["puzzle"] not in puzzle_ids:
                fail(f"{where}: '{owner}' references unknown puzzle '{a['puzzle']}'")
            for k in ("give", "take", "wear", "unwear"):
                if k in a and a[k] not in items:
                    fail(f"{where}: '{owner}' {k}s '{a[k]}', which is not in the chapter's 'items'")
            if "give" in a:
                gives.add(a["give"])
            if "flag" in a:
                flags_set.add(a["flag"])
            if "climb" in a and a["climb"] != "ground" and a["climb"] not in sc.get("levels", {}):
                fail(f"{where}: '{owner}' climbs to unknown level '{a['climb']}'")
            if "fx" in a and (a["fx"] not in ALLOWED_FX or not isinstance(a.get("to"), (int, float))):
                fail(f"{where}: '{owner}' fx needs one of {sorted(ALLOWED_FX)} and a 'to' x")
            if "hand_over" in a:
                ho = a["hand_over"]
                if not isinstance(ho, dict) or set(ho) - {"item", "to", "flag", "note"}:
                    fail(f"{where}: '{owner}' hand_over may only use item/to/flag/note")
                elif ho.get("item") not in items:
                    fail(f"{where}: '{owner}' hands over '{ho.get('item')}', which is not in the chapter's 'items'")
                elif "to" in ho and ho["to"] not in npc_ids:
                    fail(f"{where}: '{owner}' hands an item to unknown npc '{ho['to']}'")
                else:
                    if "flag" in ho:
                        flags_set.add(ho["flag"])
            if "set_tod" in a and (tods is None or a["set_tod"] not in tods):
                fail(f"{where}: '{owner}' set_tod '{a['set_tod']}' is not in the chapter's clock.tods")
            if "use_up" in a:
                uid = a["use_up"] if isinstance(a["use_up"], str) else (a["use_up"] or {}).get("item") if isinstance(a["use_up"], dict) else None
                if not isinstance(uid, str) or uid not in items:
                    fail(f"{where}: '{owner}' use_up must name an item from the chapter's 'items'")
            if "set_weather" in a and (wx_states is None or a["set_weather"] not in wx_states):
                fail(f"{where}: '{owner}' set_weather '{a['set_weather']}' is not in the chapter's weather.states")
            if "noise" in a:
                if i != len(acts) - 1:
                    fail(f"{where}: '{owner}': noise must be the last action")
                nid = a["noise"]["id"] if isinstance(a["noise"], dict) else a["noise"]
                if not isinstance(nid, str) or not nid:
                    fail(f"{where}: '{owner}': noise needs an id string")
                noises.add(nid)
            if "goto" in a:
                if i != len(acts) - 1:
                    fail(f"{where}: '{owner}': goto must be the last action")
                gotos.append((where, owner, a))
    for sid, sc in [("main", data)] + list(scenes.items()):
        ww = sc.get("worldWidth", 640)
        where = f"{name} [{sid}]"
        for n in sc.get("npcs", []):
            for key in ("id", "base", "name", "x"):
                if key not in n:
                    fail(f"{where}: npc missing key '{key}'")
            if "dialog" not in n and "bark" not in n:
                fail(f"{where}: npc '{n['id']}' needs dialog or bark lines")
            unk = set(n) - NPC_KEYS
            if unk:
                fail(f"{where}: npc '{n['id']}' has unknown key(s) {sorted(unk)}")
            if "bark" in n and (not isinstance(n["bark"], list) or not all(isinstance(x, str) and x for x in n["bark"])):
                fail(f"{where}: npc '{n['id']}' bark must be a list of lines")
            if "greeting_by_item" in n:
                g = n["greeting_by_item"]
                if not isinstance(g, dict) or g.get("item") not in items or not isinstance(g.get("lines"), list) or not g["lines"]:
                    fail(f"{where}: npc '{n['id']}' greeting_by_item needs an item from 'items' and lines")
            if "follow_if_item" in n and n["follow_if_item"] not in items:
                fail(f"{where}: npc '{n['id']}' follow_if_item names unknown item '{n['follow_if_item']}'")
            if "leave_after" in n and n["leave_after"] is not True:
                fail(f"{where}: npc '{n['id']}' leave_after must be true")
            if "hear" in n:
                h2 = n["hear"]
                if not isinstance(h2, dict) or not isinstance(h2.get("on_noise"), str) or not isinstance(h2.get("lines"), list) or not h2["lines"]:
                    fail(f"{where}: npc '{n['id']}' hear needs on_noise and lines")
                else:
                    hears.append((where, n["id"], h2))
                    check_actions(where, n["id"] + " (hear)", h2.get("actions", []), sc, gotos)
            if n["base"] not in ALLOWED_NPC_BASES:
                fail(f"{where}: npc base '{n['base']}' not in {sorted(ALLOWED_NPC_BASES)}")
            if n["id"] in all_ids:
                fail(f"{where}: duplicate id '{n['id']}'")
            all_ids.add(n["id"])
            for r in n.get("react", []):
                if not isinstance(r.get("lines"), list) or not r["lines"]:
                    fail(f"{where}: npc '{n['id']}' react entry needs lines")
                conds.append((where, n["id"], r.get("if")))
                check_actions(where, n["id"], r.get("actions", []), sc, gotos)
            for c in n.get("chatter", []):
                if not isinstance(c, (list, str)) or not c:
                    fail(f"{where}: npc '{n['id']}' chatter entries are lines (a string or a list)")
            for st in n.get("routine", []):
                acts = set(st) & {"walk", "wait", "anim"} if isinstance(st, dict) else set()
                if not isinstance(st, dict) or len(acts) > 1 or not (acts or "face" in st) \
                        or set(st) - ALLOWED_ROUTINE_STEPS - {"t"}:
                    fail(f"{where}: npc '{n['id']}' routine step {st}: one of walk/wait/anim (or face alone), plus optional face/t")
                if "walk" in st and not 24 <= st["walk"] <= ww - 24:
                    fail(f"{where}: npc '{n['id']}' walks outside the scene ({st['walk']})")
                if "anim" in st and st["anim"] not in ALLOWED_ANIMS:
                    fail(f"{where}: npc '{n['id']}' anim '{st['anim']}' not in {sorted(ALLOWED_ANIMS)}")
        for p in sc.get("props", []):
            if p.get("type") not in ALLOWED_PROPS:
                fail(f"{where}: prop type '{p.get('type')}' not in {sorted(ALLOWED_PROPS)}")
        for c in sc.get("critters", []):
            if c.get("type") not in ALLOWED_CRITTERS or not isinstance(c.get("x"), (int, float)):
                fail(f"{where}: critter {c} needs type in {sorted(ALLOWED_CRITTERS)} and x")
        for h in sc.get("hotspots", []):
            for key in ("id", "x", "label", "actions"):
                if key not in h:
                    fail(f"{where}: hotspot missing key '{key}'")
            if h["id"] in all_ids:
                fail(f"{where}: duplicate id '{h['id']}'")
            all_ids.add(h["id"])
            unk = set(h) - HOTSPOT_KEYS
            if unk:
                fail(f"{where}: hotspot '{h['id']}' has unknown key(s) {sorted(unk)}")
            if not 0 <= h["x"] <= ww:
                fail(f"{where}: hotspot '{h['id']}' x {h['x']} outside the scene (0..{ww})")
            if h.get("kind", "clue") not in ALLOWED_SPOT_KINDS:
                fail(f"{where}: hotspot '{h['id']}' kind not in {sorted(ALLOWED_SPOT_KINDS)}")
            if "look_stages" in h:
                ls = h["look_stages"]
                if not isinstance(ls, list) or not 1 <= len(ls) <= 3 or not all(
                        isinstance(stg, list) and stg and all(isinstance(x, str) and x for x in stg) for stg in ls):
                    fail(f"{where}: hotspot '{h['id']}' look_stages must be 1-3 lists of lines")
            if "collectible" in h and h["collectible"] is not True:
                fail(f"{where}: hotspot '{h['id']}' collectible must be true")
            lvl = h.get("level", "ground")
            if lvl != "ground" and lvl not in sc.get("levels", {}):
                fail(f"{where}: hotspot '{h['id']}' is on unknown level '{lvl}'")
            if "show" in h:
                conds.append((where, h["id"], h["show"]))
            if "draw" in h:
                if h["draw"].get("icon") not in ALLOWED_ICONS:
                    fail(f"{where}: hotspot '{h['id']}' draws unknown icon (one of {sorted(ALLOWED_ICONS)})")
                conds.append((where, h["id"], h["draw"].get("if")))
            states = [(h.get("prompt"), h["actions"])]
            for st in h.get("when", []):
                if "if" not in st or "actions" not in st:
                    fail(f"{where}: hotspot '{h['id']}' has a 'when' entry without if/actions")
                if set(st) - WHEN_KEYS:
                    fail(f"{where}: hotspot '{h['id']}' when entry may only use {sorted(WHEN_KEYS)}")
                conds.append((where, h["id"], st["if"]))
                states.append((st.get("prompt"), st["actions"]))
            for _, acts in states:
                check_actions(where, h["id"], acts, sc, gotos)
    # ---- adventure state: objects, flags and the conditions that read them ----
    combine_results = set()
    for iid, it in items.items():
        if not it.get("name") or not it.get("desc"):
            fail(f"{name}: item '{iid}' needs a name and desc")
        unk = set(it) - ITEM_KEYS
        if unk:
            fail(f"{name}: item '{iid}' has unknown key(s) {sorted(unk)}")
        if "combine" in it:
            for partner, R in (it["combine"] or {}).items():
                if partner not in items:
                    fail(f"{name}: item '{iid}' combines with unknown item '{partner}'")
                if not isinstance(R, dict) or set(R) - {"result", "say", "flag", "note"}:
                    fail(f"{name}: item '{iid}' combine entry may only use result/say/flag/note")
                if "result" in R and R["result"] not in items:
                    fail(f"{name}: item '{iid}' combine result '{R['result']}' is not an item")
                if "result" in R:
                    combine_results.add(R["result"])
                if "flag" in R:
                    flags_set.add(R["flag"])
        if "give_only_to" in it:
            g = it["give_only_to"]
            if isinstance(g, dict) and set(g) - {"npc", "lines"}:
                fail(f"{name}: item '{iid}' give_only_to may only use npc/lines")
            to = g if isinstance(g, str) else (g or {}).get("npc") if isinstance(g, dict) else None
            if not isinstance(to, str) or not to or to not in npc_ids:
                fail(f"{name}: item '{iid}' give_only_to must name a known npc (string or {{npc, lines}})")
            if isinstance(g, dict) and "lines" in g and (not isinstance(g["lines"], list) or not all(isinstance(x, str) and x for x in g["lines"])):
                fail(f"{name}: item '{iid}' give_only_to lines must be a list of lines")
        if "wearable" in it and it["wearable"] is not True:
            fail(f"{name}: item '{iid}' wearable must be true")
        if "uses" in it and (not isinstance(it["uses"], int) or isinstance(it["uses"], bool) or it["uses"] < 1):
            fail(f"{name}: item '{iid}' uses must be an integer >= 1")
        if "consumed_on_use" in it and it["consumed_on_use"] is not True:
            fail(f"{name}: item '{iid}' consumed_on_use must be true")
    for iid in items:
        if iid not in gives and iid not in combine_results:
            fail(f"{name}: item '{iid}' is never given to Johannes")
    for where, nid_, h2 in hears:
        if h2["on_noise"] not in noises:
            fail(f"{where}: npc '{nid_}' hears unknown noise '{h2['on_noise']}'")
    for k, c in data.get("hide", {}).items():
        conds.append((name, "hide." + k, c))
    for sid, sc in scenes.items():
        for k, c in sc.get("hide", {}).items():
            conds.append((name, f"{sid}.hide.{k}", c))
    for g in data.get("goals", []):
        if not g.get("text"):
            fail(f"{name}: a goal needs text")
        conds.append((name, "goals", g.get("if")))
    npc_ids = {n["id"] for _, sc in [("main", data)] + list(scenes.items()) for n in sc.get("npcs", [])}
    for where, owner, c in conds:
        if c is None:
            continue
        if not isinstance(c, dict) or set(c) - COND_KEYS:
            fail(f"{where}: '{owner}' condition {c} may only use {sorted(COND_KEYS)}")
        L = lambda v: [] if v is None else (v if isinstance(v, list) else [v])
        for i in L(c.get("has")) + L(c.get("lacks")) + L(c.get("worn")) + L(c.get("not_worn")):
            if i != "knap" and i not in items:
                fail(f"{where}: '{owner}' condition names unknown item '{i}'")
        for f in L(c.get("flag")) + L(c.get("noflag")):
            if f not in flags_set:
                fail(f"{where}: '{owner}' condition reads flag '{f}', which no action sets")
        for k in L(c.get("solved")) + L(c.get("unsolved")):
            if k not in puzzle_ids:
                fail(f"{where}: '{owner}' condition names unknown puzzle '{k}'")
        for k in L(c.get("met")):
            if k not in npc_ids:
                fail(f"{where}: '{owner}' condition names unknown npc '{k}'")
        for n in L(c.get("present")) + L(c.get("absent")):
            if n not in npc_ids:
                fail(f"{where}: '{owner}' condition names unknown npc '{n}'")
        if "witness" in c and not isinstance(c["witness"], int):
            fail(f"{where}: '{owner}' witness must be a count of people")
        if "empty_hands" in c and c["empty_hands"] is not True:
            fail(f"{where}: '{owner}' empty_hands must be true")
        for t in L(c.get("tod")):
            if tods is None or t not in tods:
                fail(f"{where}: '{owner}' condition names unknown tod '{t}'")
        for w in L(c.get("weather")):
            if wx_states is None or w not in wx_states:
                fail(f"{where}: '{owner}' condition names unknown weather '{w}'")
        for s2 in L(c.get("scene")) + L(c.get("not_scene")):
            if s2 not in scene_ids:
                fail(f"{where}: '{owner}' condition names unknown scene '{s2}'")
    if "button" in data and (not isinstance(data["button"], list) or not data["button"]):
        fail(f"{name}: 'button' (Johannes' thoughts about the brass button) must be a list of lines")
    for where, hid, a in gotos:
        if a["goto"] not in scene_ids:
            fail(f"{where}: hotspot '{hid}' goes to unknown scene '{a['goto']}'")
        target_ww = (data if a["goto"] == "main" else scenes[a["goto"]]).get("worldWidth", 640)
        if not isinstance(a.get("x"), int) or not 24 <= a["x"] <= target_ww - 24:
            fail(f"{where}: hotspot '{hid}' goto needs an arrival x inside '{a['goto']}' (24..{target_ww - 24})")
    for sid in scenes:
        if not any(a["goto"] == sid for _, _, a in gotos):
            fail(f"{name}: scene '{sid}' has no door leading into it")
        if not scenes[sid].get("one_way") and not any(w.endswith(f"[{sid}]") and a["goto"] != sid for w, _, a in gotos):
            fail(f"{name}: scene '{sid}' has no way out")
    # ---- landmarks: the triad rule for exteriors (§19) ----
    if "landmarks" in data:
        lm = data["landmarks"]
        if not isinstance(lm, list) or not all(isinstance(x, str) for x in lm):
            fail(f"{name}: landmarks must be a list of hotspot ids")
        for x in lm:
            if x not in all_ids:
                fail(f"{name}: landmark '{x}' is not a hotspot in this chapter")
    # ---- puzzles ----
    for pid, pz in data.get("puzzles", {}).items():
        if pz.get("type") not in ALLOWED_PUZZLE_TYPES:
            fail(f"{name}: puzzle '{pid}' type '{pz.get('type')}' not in {sorted(ALLOWED_PUZZLE_TYPES)}")
        if not pz.get("title"):
            fail(f"{name}: puzzle '{pid}' missing title")
        t = pz["type"]
        if t == "match":
            if not pz.get("left") or not pz.get("right") or not pz.get("solution"):
                fail(f"{name}: match puzzle '{pid}' needs left/right/solution")
            if len(pz["left"]) > 3 or len(pz["right"]) > 3:
                warn(f"{name}: match puzzle '{pid}' has more than 3 rows — layout may overflow")
        elif t == "order":
            if not pz.get("rounds"):
                fail(f"{name}: order puzzle '{pid}' needs rounds")
            for r in pz["rounds"]:
                if not r.get("cards") or not r.get("solution"):
                    fail(f"{name}: order puzzle '{pid}' round missing cards/solution")
                if len(r["cards"]) > 4:
                    warn(f"{name}: order puzzle '{pid}' has more than 4 cards — layout may overflow")
        elif t == "slot":
            if not pz.get("template") or not pz.get("blanks"):
                fail(f"{name}: slot puzzle '{pid}' needs template/blanks")
            for b in pz["blanks"]:
                if b["correct"] not in b["options"]:
                    fail(f"{name}: slot puzzle '{pid}' correct answer not among options")
        elif t == "route":
            if not pz.get("steps"):
                fail(f"{name}: route puzzle '{pid}' needs steps")
            for s in pz["steps"]:
                if not any(o.get("correct") for o in s["options"]):
                    fail(f"{name}: route puzzle '{pid}' step has no correct option")

    # ---- final ----
    fin = data.get("final")
    if not fin:
        fail(f"{name}: missing 'final' (the way onward)")
    for key in ("x", "label", "requires", "lockedSay", "say"):
        if key not in fin:
            fail(f"{name}: final missing key '{key}'")
    for req in fin["requires"]:
        if req not in puzzle_ids and req not in all_ids:
            fail(f"{name}: final requires unknown puzzle or hotspot '{req}'")

    # ---- density & decoys (warn now; becomes fail per wave — PLAN-DIVERSITY §8) ----
    for sid, sc in [("main", data)] + list(scenes.items()):
        hs_all = sc.get("hotspots", [])
        if hs_all:
            decoys = [h for h in hs_all if h.get("kind") in ("ambience", "vista", "overhear")]
            ratio = len(decoys) / len(hs_all)
            if ratio < 0.3:
                warn(f"{name} [{sid}]: decoy ratio {ratio:.0%} < 30% ({len(decoys)}/{len(hs_all)})")
            for h in decoys:
                acts = h.get("actions") or []
                if not any(a.get("say") for a in acts):
                    warn(f"{name} [{sid}]: decoy '{h['id']}' has no authored look text")
        for n in sc.get("npcs", []):
            # a bark-only crowd (bark, no dialog) is its own design (§29) —
            # the chatter rule targets exposition NPCs only
            if (not n.get("chatter") or len(n["chatter"]) < 2) and not ("bark" in n and "dialog" not in n):
                warn(f"{name} [{sid}]: npc '{n['id']}' has fewer than 2 chatter lines")
    if data.get("room") in EXTERIOR_ROOMS and not data.get("schematic") and len(data.get("landmarks") or []) < 3:
        warn(f"{name}: exterior has fewer than 3 landmarks (the triad rule)")

    return data


def diversity_stats(c: dict) -> dict:
    """Per-chapter numbers for the --report matrix (PLAN-DIVERSITY §8)."""
    ptypes = [p.get("type", "?") for p in (c.get("puzzles") or {}).values()]
    hs = list(c.get("hotspots") or [])
    for sc in (c.get("scenes") or {}).values():
        hs += sc.get("hotspots") or []
    decoys = [h for h in hs if h.get("kind") in ("ambience", "vista", "overhear")]
    whens = sum(len(h.get("when") or []) for h in hs)
    npcs = list(c.get("npcs") or [])
    for sc in (c.get("scenes") or {}).values():
        npcs += sc.get("npcs") or []
    reacts = sum(len(n.get("react") or []) for n in npcs)
    chatter = sum(len(n.get("chatter") or []) for n in npcs)
    verbs = set()
    for h in hs:
        for st in [h] + (h.get("when") or []):
            for a in st.get("actions") or []:
                verbs.update(a.keys())
    for n in npcs:
        for r in n.get("react") or []:
            for a in r.get("actions") or []:
                verbs.update(a.keys())
    col = sum(1 for h in hs if h.get("collectible"))
    return {
        "puzzles": len(ptypes),
        "types": "+".join(f"{t[0]}" for t in ptypes) or "-",
        "spots": len(hs),
        "decoy": round(100 * len(decoys) / len(hs)) if hs else 0,
        "npc": len(npcs),
        "react": reacts,
        "cha": chatter,
        "when": whens,
        "items": len(c.get("items") or {}),
        "verbs": len(verbs - {"say"}),
        "lm": len(c.get("landmarks") or []),
        "col": col,
        "clock": "y" if c.get("clock") else "-",
        "wx": "y" if c.get("weather") else "-",
        "hint": "y" if c.get("hint") else "-",
    }


def generate(chapters: list[dict], ui: dict) -> str:
    header = (
        "/* SPOR content — AUTO-GENERATED by tools/build_chapters.py from docs/chapters/*.md + ui.json.\n"
        "   Do not edit by hand: edit the .md chapter files and re-run the script. */\n"
    )
    body = json.dumps(chapters, ensure_ascii=False, indent=1)
    ui_block = "window.SPOR_UI = " + json.dumps(ui, ensure_ascii=False, indent=1) + ";"
    return header + ui_block + "\n// ===CHAPTERS:START===\nwindow.SPOR_CHAPTERS = " + body + ";\n// ===CHAPTERS:END===\n"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="validate only")
    ap.add_argument("--report", action="store_true", help="validate + print the per-chapter diversity matrix")
    ap.add_argument("--new", metavar="SLUG", help="scaffold a new chapter md")
    ap.add_argument("--order", type=int, help="order for --new")
    args = ap.parse_args()

    if args.new:
        slug = re.sub(r"[^a-z0-9-]+", "-", args.new.lower()).strip("-")
        order = args.order or (len(chapter_files()) + 1)
        nn = f"{order:02d}"
        target = CHAPTERS_DIR / f"{nn}-{slug}.md"
        if target.exists():
            fail(f"{target.name} already exists")
        tpl = (CHAPTERS_DIR / "TEMPLATE.md").read_text(encoding="utf-8")
        tpl = tpl.replace("chNN", f"ch{nn}").replace("NN", f"{nn}")
        target.write_text(tpl, encoding="utf-8")
        print(f"  ✓ scaffolded {target.relative_to(ROOT)}")
        print("  → fill it in, then run: python3 tools/build_chapters.py")
        return

    ui = load_ui()
    files = chapter_files()
    print(f"Found {len(files)} chapter file(s) with game data.")
    chapters = []
    for p in files:
        print(f"  · validating {p.name}")
        chapters.append(parse_chapter(p))

    chapters.sort(key=lambda c: c["order"])
    ids = [c["id"] for c in chapters]
    if len(ids) != len(set(ids)):
        fail("duplicate chapter ids across files")
    orders = [c["order"] for c in chapters]
    if orders != list(range(1, len(orders) + 1)):
        warn(f"orders are not 1..N contiguous: {orders}")

    print(f"  ✓ all chapters valid — orders {orders}")
    if args.report:
        print("\n=== SPOR diversity matrix (per chapter) ===")
        print(f"{'chapter':<26}{'pzl':>4}{'types':<8}{'spot':>5}{'dec%':>5}{'npc':>4}{'rch':>4}{'cha':>4}{'when':>5}{'itm':>4}{'vrb':>4}{'lm':>3}{'col':>4}{'clk':>4}{'wx':>3}{'hnt':>4}")
        for c in chapters:
            s = diversity_stats(c)
            print(f"{c['id'] + ' ' + c['place'][:18]:<26}{s['puzzles']:>4}{s['types']:<8}{s['spots']:>5}{s['decoy']:>4}%{s['npc']:>4}{s['react']:>4}{s['cha']:>4}{s['when']:>5}{s['items']:>4}{s['verbs']:>4}{s['lm']:>3}{s['col']:>4}{s['clock']:>4}{s['wx']:>3}{s['hint']:>4}")
        print("\nlegend: pzl=formal puzzles, types=M/m/S/r, dec%=decoy spots, rch=reacts, cha=chatter,"
              " when=when-branches, itm=items, vrb=action verbs beyond say, lm=landmarks, col=collectibles,"
              " clk=clock, wx=weather, hnt=hint config")
        print("check OK")
        return
    if args.check:
        print("check OK")
        return

    CONTENT_FILE.write_text(generate(chapters, ui), encoding="utf-8")
    print(f"  ✓ wrote {CONTENT_FILE.relative_to(ROOT)} ({len(chapters)} chapters)")


if __name__ == "__main__":
    main()

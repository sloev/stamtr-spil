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
ALLOWED_CRITTERS = {"hen", "cat", "dog", "horse", "cow", "sheep", "goose"}
ALLOWED_SPOT_KINDS = {"clue", "ambience", "door", "secret"}   # secret: no marker
ACTION_KEYS = {"say", "puzzle", "note", "goto", "give", "take", "flag", "climb", "fx"}
COND_KEYS = {"has", "lacks", "flag", "noflag", "solved", "unsolved", "met"}
ALLOWED_ICONS = {"knap", "stige", "ark", "sten", "aeg"}   # pixel icons in engine.js ICONS
ALLOWED_FX = {"gust"}
ALLOWED_ROUTINE_STEPS = {"walk", "wait", "anim", "face"}
ALLOWED_ANIMS = {"work", "write", "reach"}
ALLOWED_PUZZLE_TYPES = {"match", "order", "slot", "route"}
ALLOWED_NPC_BASES = {"woman", "man", "elder"}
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
ENGINE_FILE = ROOT / "docs" / "engine.js"


def load_ui() -> dict:
    """Read docs/chapters/ui.json and check it covers every tr('key') in engine.js."""
    try:
        ui = json.loads(UI_FILE.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        fail(f"ui.json: {e}")
    if not isinstance(ui, dict) or not all(isinstance(v, str) and v.strip() for v in ui.values()):
        fail("ui.json must be an object of non-empty strings")
    used = set(re.findall(r"\btr\('(\w+)'", ENGINE_FILE.read_text(encoding="utf-8")))
    missing = sorted(used - set(ui))
    if missing:
        fail(f"ui.json is missing keys used by engine.js: {missing}")
    unused = sorted(set(ui) - used)
    if unused:
        warn(f"ui.json keys not used by engine.js: {unused}")
    return ui


def fail(msg: str) -> None:
    print(f"  ✗ {msg}")
    sys.exit(1)


def warn(msg: str) -> None:
    print(f"  ⚠ {msg}")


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

    def check_actions(where, owner, acts, sc, gotos):
        for i, a in enumerate(acts):
            if not isinstance(a, dict) or not set(a) & ACTION_KEYS:
                fail(f"{where}: '{owner}' has an action that is not one of {sorted(ACTION_KEYS)}")
            if "puzzle" in a and a["puzzle"] not in puzzle_ids:
                fail(f"{where}: '{owner}' references unknown puzzle '{a['puzzle']}'")
            for k in ("give", "take"):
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
            if "goto" in a:
                if i != len(acts) - 1:
                    fail(f"{where}: '{owner}': goto must be the last action")
                gotos.append((where, owner, a))
    for sid, sc in [("main", data)] + list(scenes.items()):
        ww = sc.get("worldWidth", 640)
        where = f"{name} [{sid}]"
        for n in sc.get("npcs", []):
            for key in ("id", "base", "name", "x", "dialog"):
                if key not in n:
                    fail(f"{where}: npc missing key '{key}'")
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
            if not 0 <= h["x"] <= ww:
                fail(f"{where}: hotspot '{h['id']}' x {h['x']} outside the scene (0..{ww})")
            if h.get("kind", "clue") not in ALLOWED_SPOT_KINDS:
                fail(f"{where}: hotspot '{h['id']}' kind not in {sorted(ALLOWED_SPOT_KINDS)}")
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
                conds.append((where, h["id"], st["if"]))
                states.append((st.get("prompt"), st["actions"]))
            for _, acts in states:
                check_actions(where, h["id"], acts, sc, gotos)
    # ---- adventure state: objects, flags and the conditions that read them ----
    for iid, it in items.items():
        if not it.get("name") or not it.get("desc"):
            fail(f"{name}: item '{iid}' needs a name and desc")
        if iid not in gives:
            fail(f"{name}: item '{iid}' is never given to Johannes")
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
        for i in L(c.get("has")) + L(c.get("lacks")):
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
        if not any(w.endswith(f"[{sid}]") and a["goto"] != sid for w, _, a in gotos):
            fail(f"{name}: scene '{sid}' has no way out")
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

    return data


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
    if args.check:
        print("check OK")
        return

    CONTENT_FILE.write_text(generate(chapters, ui), encoding="utf-8")
    print(f"  ✓ wrote {CONTENT_FILE.relative_to(ROOT)} ({len(chapters)} chapters)")


if __name__ == "__main__":
    main()

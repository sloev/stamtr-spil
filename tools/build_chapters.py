#!/usr/bin/env python3
"""SPOR chapter pipeline.

Turns docs/chapters/*.md into docs/content.js.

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

ALLOWED_ROOMS = {"farm", "street", "coast", "archive"}
ALLOWED_PUZZLE_TYPES = {"match", "order", "slot", "route"}
ALLOWED_NPC_BASES = {"woman", "man", "elder"}
ALLOWED_PROPS = {"sign", "fence", "well", "cart", "table", "crate", "boat", "net",
                 "lampdesk", "drawers", "papers", "bush"}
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

UI_BLOCK = """window.SPOR_UI = {
  subtitle: "ET EVENTYR GENNEM FAMILIENS FORTID",
  start: "TRYK FOR AT BEGYNDE",
  basedOn: "BASERET PÅ FAMILIENS EGNE HISTORIER · KILDE: sloev/tree",
  select: "FAMILIENS HISTORIER",
  selectHint: "En historie ad gangen. Færdige historier låser de næste op.",
  done: "FÆRDIG", locked: "LÅST", play: "SPIL ▶",
  enter: "TRÆD IND",
  journal: "LOMMEBOG", menu: "MENY",
  journalTitle: "LOMMEBOGEN",
  itemsTab: "GENSTANDE", notesTab: "NOTER", close: "LUK",
  noItems: "Ingen genstande endnu. De kommer ved gennemførte kapitler.",
  noNotes: "Ingen noter endnu. Undersøg, tal og løs gåder.",
  reset: "NULSTIL SPIL", resetConfirm: "SIKKER? TRYK IGEN",
  resume: "FORTSÆT", toStories: "TIL HISTORIERNE",
  cont: "VIDERE",
  finalText: "Familiens historier fortsætter. Nye kapitler skrives fra kilderne — kopiér docs/chapters/TEMPLATE.md og kør python3 tools/build_chapters.py."
};"""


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

    # ---- npcs ----
    npc_ids = set()
    for n in data.get("npcs", []):
        for key in ("id", "base", "name", "x", "dialog"):
            if key not in n:
                fail(f"{name}: npc missing key '{key}'")
        if n["base"] not in ALLOWED_NPC_BASES:
            fail(f"{name}: npc base '{n['base']}' not in {sorted(ALLOWED_NPC_BASES)}")
        if n["id"] in npc_ids:
            fail(f"{name}: duplicate npc id '{n['id']}'")
        npc_ids.add(n["id"])

    # ---- props ----
    for p in data.get("props", []):
        if p.get("type") not in ALLOWED_PROPS:
            fail(f"{name}: prop type '{p.get('type')}' not in {sorted(ALLOWED_PROPS)}")

    # ---- hotspots ----
    puzzle_ids = set(data.get("puzzles", {}).keys())
    spot_ids = set()
    for h in data.get("hotspots", []):
        for key in ("id", "x", "label", "actions"):
            if key not in h:
                fail(f"{name}: hotspot missing key '{key}'")
        if h["id"] in spot_ids or h["id"] in npc_ids:
            fail(f"{name}: duplicate hotspot id '{h['id']}'")
        spot_ids.add(h["id"])
        for a in h["actions"]:
            if "say" not in a and "puzzle" not in a and "note" not in a:
                fail(f"{name}: hotspot '{h['id']}' has an action that is say/puzzle/note")
            if "puzzle" in a and a["puzzle"] not in puzzle_ids:
                fail(f"{name}: hotspot '{h['id']}' references unknown puzzle '{a['puzzle']}'")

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
        if req not in puzzle_ids:
            fail(f"{name}: final requires unknown puzzle '{req}'")

    return data


def generate(chapters: list[dict]) -> str:
    header = (
        "/* SPOR content — AUTO-GENERATED by tools/build_chapters.py from docs/chapters/*.md.\n"
        "   Do not edit by hand: edit the .md chapter files and re-run the script. */\n"
    )
    body = json.dumps(chapters, ensure_ascii=False, indent=1)
    return header + UI_BLOCK + "\n// ===CHAPTERS:START===\nwindow.SPOR_CHAPTERS = " + body + ";\n// ===CHAPTERS:END===\n"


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

    CONTENT_FILE.write_text(generate(chapters), encoding="utf-8")
    print(f"  ✓ wrote {CONTENT_FILE.relative_to(ROOT)} ({len(chapters)} chapters)")


if __name__ == "__main__":
    main()

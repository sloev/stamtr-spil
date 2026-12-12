#!/usr/bin/env python3
"""SPOR proofreading round-trip: export every player-facing text, apply corrections back.

Usage:
  python3 tools/proofread.py export              # writes proofreading/SPOR-tekster.xlsx (+ .md, .docx reading copies)
  python3 tools/proofread.py apply FILE.xlsx     # writes the "Rettelse" column back into the sources
  python3 tools/proofread.py apply FILE.csv --dry-run

Sources: the ```game JSON in docs/chapters/NN-*.md and the interface text in
docs/chapters/ui.json. Each exported row carries a short ID (ch05-012), the JSON
path of the string, and the text as exported. "apply" only replaces a string
when it still matches the exported text (if the path moved, it looks for the
same text elsewhere in that file), so a sheet can come back weeks later.
Edits are made in place inside the source files: formatting is untouched.
Afterwards run: python3 tools/build_chapters.py
"""

import argparse
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHAPTERS_DIR = ROOT / "docs" / "chapters"
UI_FILE = CHAPTERS_DIR / "ui.json"
OUT_DIR = ROOT / "proofreading"
HEADERS = ["ID", "Kapitel", "Hvor", "Hvem / hvad", "Faktatekst", "Tekst", "Rettelse", "Kommentar", "Sti"]
TAG_RE = re.compile(r"\[(DOKUMENTERET|FORTOLKNING|FAMILIEOPLYSNING|HYPOTESE|[A-ZÆØÅ ]{6,})\]")


# ---------------------------------------------------------------- JSON with spans
class SpanParser:
    """Minimal JSON parser that records (start, end) source offsets of every string value."""

    def __init__(self, text: str, offset: int = 0):
        self.s, self.i, self.base = text, 0, offset
        self.spans: dict[tuple, tuple[int, int]] = {}

    def ws(self):
        while self.i < len(self.s) and self.s[self.i] in " \t\r\n":
            self.i += 1

    def value(self, path):
        self.ws()
        c = self.s[self.i]
        if c == "{":
            self.i += 1
            out = {}
            self.ws()
            if self.s[self.i] == "}":
                self.i += 1
                return out
            while True:
                self.ws()
                key = self.string()
                self.ws()
                assert self.s[self.i] == ":", f"':' expected at {self.i}"
                self.i += 1
                out[key] = self.value(path + (key,))
                self.ws()
                c = self.s[self.i]
                self.i += 1
                if c == "}":
                    return out
                assert c == ",", f"',' expected at {self.i}"
        if c == "[":
            self.i += 1
            out = []
            self.ws()
            if self.s[self.i] == "]":
                self.i += 1
                return out
            while True:
                out.append(self.value(path + (len(out),)))
                self.ws()
                c = self.s[self.i]
                self.i += 1
                if c == "]":
                    return out
                assert c == ",", f"',' expected at {self.i}"
        if c == '"':
            start = self.i
            v = self.string()
            self.spans[path] = (self.base + start, self.base + self.i)
            return v
        m = re.compile(r"-?\d+(\.\d+)?([eE][-+]?\d+)?|true|false|null").match(self.s, self.i)
        assert m, f"bad JSON at {self.i}"
        self.i = m.end()
        return json.loads(m.group(0))

    def string(self):
        assert self.s[self.i] == '"', f"string expected at {self.i}"
        v, end = json.decoder.scanstring(self.s, self.i + 1)
        self.i = end
        return v


def load_source(path: Path):
    """-> (full text, data, spans) for a chapter .md or ui.json."""
    text = path.read_text(encoding="utf-8")
    if path.suffix == ".json":
        start, body = 0, text
    else:
        m = re.search(r"```game\s*(\{.*?\})\s*```", text, re.DOTALL)
        if not m:
            return text, None, {}
        start, body = m.start(1), m.group(1)
    p = SpanParser(body, start)
    data = p.value(())
    if json.loads(body) != data:
        sys.exit(f"internal: span parser disagrees with json for {path.name}")
    return text, data, p.spans


def path_str(path: tuple) -> str:
    return "/" + "/".join(str(k) for k in path)


def parse_path(s: str) -> tuple:
    return tuple(int(k) if k.isdigit() else k for k in s.strip("/").split("/")) if s.strip("/") else ()


# ---------------------------------------------------------------- collecting rows
def collect_chapter(data: dict, md: str):
    """Yield sections [(heading, [row dict])] in reading order for one chapter."""
    cid = data["id"]
    rows_all = []
    seq = [0]

    def row(path, where, who, fact=False):
        node = data
        for k in path:
            node = node[k]
        seq[0] += 1
        r = {"ID": f"{cid}-{seq[0]:03d}", "Kapitel": f"{data['order']:02d} {data['title']}",
             "Hvor": where, "Hvem / hvad": who,
             "Faktatekst": "JA" if fact or TAG_RE.search(node) else "",
             "Tekst": node, "Rettelse": "", "Kommentar": "", "Sti": path_str(path)}
        rows_all.append(r)
        return r

    sections = []

    def sec(title):
        sections.append((title, []))
        return sections[-1][1]

    def lines(out, path, where, who, fact=False):
        node = data
        for k in path:
            node = node[k]
        for i in range(len(node)):
            out.append(row(path + (i,), where, who, fact))

    def actions(out, path, where, acts):
        for i, a in enumerate(acts):
            if "say" in a:
                lines(out, path + (i, "say", "lines"), where, a["say"].get("who", "Johannes"))
            if "note" in a:
                out.append(row(path + (i, "note"), where, "Note i lommebogen", True))

    def scene(out, base, sc, where):
        for ni, n in enumerate(sc.get("npcs", [])):
            p = base + ("npcs", ni)
            out.append(row(p + ("name",), where, "Personens navn", True))
            lines(out, p + ("dialog",), where, n["name"] + " (første møde)")
            lines(out, p + ("after",), where, n["name"] + " (efter gåden)") if n.get("after") else None
            for ri, r in enumerate(n.get("react", [])):
                lines(out, p + ("react", ri, "lines"), where, n["name"] + " (reaktion)")
            for ci, c in enumerate(n.get("chatter", [])):
                if isinstance(c, list):
                    lines(out, p + ("chatter", ci), where, n["name"] + " (småsnak)")
                else:
                    out.append(row(p + ("chatter", ci), where, n["name"] + " (småsnak)"))
        for pi, pr in enumerate(sc.get("props", [])):
            if "text" in pr:
                out.append(row(base + ("props", pi, "text"), where, "Skilt (pixelskrift, STORE bogstaver)"))
        for hi, h in enumerate(sc.get("hotspots", [])):
            p = base + ("hotspots", hi)
            kind = {"door": "Dør", "ambience": "Stemning", "secret": "Skjult"}.get(h.get("kind"), "Spor")
            out.append(row(p + ("label",), where, f"{kind}: navn"))
            if "prompt" in h:
                out.append(row(p + ("prompt",), where, f"{kind} «{h['label']}»: knaptekst"))
            actions(out, p + ("actions",), f"{where} › {h['label']}", h["actions"])
            for wi, w in enumerate(h.get("when", [])):
                if "prompt" in w:
                    out.append(row(p + ("when", wi, "prompt"), where, f"{kind} «{h['label']}»: knaptekst (senere)"))
                actions(out, p + ("when", wi, "actions"), f"{where} › {h['label']} (senere)", w["actions"])

    s = sec("Kapitelkort")
    for k, who in (("title", "Titel"), ("place", "Sted"), ("date", "Dato")):
        s.append(row((k,), "Kapitelvalg", who, k != "title"))
    lines(s, ("intro",), "Kapitelkort", "Intro")
    if "objective" in data:
        s.append(row(("objective",), "Mål", "Mål"))
    for gi, g in enumerate(data.get("goals", [])):
        s.append(row(("goals", gi, "text"), "Mål", "Delmål"))

    s = sec(f"Udenfor: {data['place']}")
    scene(s, (), data, data["place"])
    for sid, sc in data.get("scenes", {}).items():
        s = sec(f"Indenfor: {sc['title']}")
        s.append(row(("scenes", sid, "title"), sc["title"], "Rummets navn"))
        scene(s, ("scenes", sid), sc, sc["title"])

    for pid, pz in data.get("puzzles", {}).items():
        s = sec(f"Gåde: {pz['title']}")
        P = ("puzzles", pid)
        where = "Gåde: " + pz["title"]
        s.append(row(P + ("title",), where, "Titel"))
        for k, who in (("objective", "Mål"), ("brief", "Instruktion"), ("template", "Skabelon ({0} = felt)")):
            if k in pz:
                s.append(row(P + (k,), where, who))
        for side, who in (("left", "Venstre kort"), ("right", "Højre kort")):
            for i in range(len(pz.get(side, []))):
                s.append(row(P + (side, i, "label"), where, who, True))
        for ri, r in enumerate(pz.get("rounds", [])):
            s.append(row(P + ("rounds", ri, "prompt"), where, f"Runde {ri + 1}: opgave"))
            for ci in range(len(r["cards"])):
                s.append(row(P + ("rounds", ri, "cards", ci, "label"), where, f"Runde {ri + 1}: kort", True))
            if "wrongFeedback" in r:
                s.append(row(P + ("rounds", ri, "wrongFeedback"), where, f"Runde {ri + 1}: ved forkert svar"))
        for bi, b in enumerate(pz.get("blanks", [])):
            for oi, o in enumerate(b["options"]):
                tag = " (rigtigt svar)" if o == b["correct"] else ""
                s.append(row(P + ("blanks", bi, "options", oi), where, f"Felt {{{bi}}}: valgmulighed{tag}", True))
        for si, st in enumerate(pz.get("steps", [])):
            s.append(row(P + ("steps", si, "prompt"), where, f"Trin {si + 1}: spørgsmål"))
            for oi, o in enumerate(st["options"]):
                ok = " (rigtigt)" if o.get("correct") else ""
                s.append(row(P + ("steps", si, "options", oi, "label"), where, f"Trin {si + 1}: valg{ok}"))
                if "outcome" in o:
                    s.append(row(P + ("steps", si, "options", oi, "outcome"), where, f"Trin {si + 1}: svar på «{o['label']}»", True))
        if "wrongFeedback" in pz:
            s.append(row(P + ("wrongFeedback",), where, "Ved forkert svar"))
        lines(s, P + ("success",), where, pz.get("successWho", "Johannes") + " (løst)")
        if "note" in pz:
            s.append(row(P + ("note",), where, "Note i lommebogen", True))

    s = sec("Lommen")
    for iid, it in data.get("items", {}).items():
        s.append(row(("items", iid, "name"), "Genstand", "Navn"))
        lines(s, ("items", iid, "desc"), "Genstand", it["name"] + ": beskrivelse")
    lines(s, ("button",), "Messingknappen", "Johannes om knappen") if data.get("button") else None
    if not s:
        sections.pop()

    s = sec("Afslutning")
    f = data["final"]
    s.append(row(("final", "label"), "Vejen videre", "Navn"))
    lines(s, ("final", "lockedSay"), "Vejen videre", f.get("sayWho", "Johannes") + " (før gåden er løst)")
    lines(s, ("final", "say"), "Vejen videre", f.get("sayWho", "Johannes"))
    lines(s, ("epilogue",), "Epilog", "Epilog")
    s.append(row(("conclusion",), "Konklusion", "Konklusion (gemmes i lommebogen)", True))
    if "keepsake" in data:
        s.append(row(("keepsake", "name"), "Erindring", "Genstand man får"))
    lines(s, ("notes",), "Lommebogen", "Note", True)
    return sections, rows_all


def collect_ui(ui: dict):
    rows = []
    for i, (k, v) in enumerate(ui.items(), 1):
        rows.append({"ID": f"ui-{i:03d}", "Kapitel": "00 Brugerflade", "Hvor": "Menuer, knapper, beskeder",
                     "Hvem / hvad": k + (" ({…} udfyldes af spillet)" if "{" in v else ""),
                     "Faktatekst": "", "Tekst": v, "Rettelse": "", "Kommentar": "", "Sti": "/" + k})
    return rows


def research_sections(md: str) -> str:
    """The chapter's research/background prose (not shown in the game), for the fact-checker."""
    a = md.find("## Research basis")
    b = md.find("## Game data")
    return md[a:b].strip() if a >= 0 else ""


def chapter_sources():
    for p in sorted(CHAPTERS_DIR.glob("[0-9][0-9]-*.md")):
        text, data, spans = load_source(p)
        if data:
            yield p, text, data, spans


# ---------------------------------------------------------------- export
INTRO = [
    ("p", "Alle tekster spilleren møder i SPOR, kapitel for kapitel, i den rækkefølge man typisk møder dem. "
          "Genereret med «python3 tools/proofread.py export» fra docs/chapters/."),
    ("p", "Rettelser skrives i kolonnen «Rettelse» i regnearket SPOR-tekster.xlsx (samme ID som her, fx ch05-012). "
          "Så kan de sættes direkte ind i spillet igen. Spørgsmål og faktatjek-fund skrives i «Kommentar»."),
    ("li", "Hvert kapitel starter med «Kildegrundlag»: forfatterens research (på engelsk, vises ikke i spillet). "
           "Det er det, spillets påstande skal holdes op imod."),
    ("li", "Linjer markeret ◆ er faktatekst: navne, datoer, noter, kort og konklusioner, der skal kunne tåle et faktatjek."),
    ("li", "Mærkerne [DOKUMENTERET], [FORTOLKNING] og [FAMILIEOPLYSNING] er en del af teksten og fortæller, "
           "hvor sikker en oplysning er. Tjek at mærket passer til kilden."),
    ("li", "Dialog og stemningstekster må gerne være digtet; noter og konklusioner må ikke påstå mere end kilderne."),
    ("li", "Skilte tegnes med en lille pixelskrift: kun STORE bogstaver, tal og få tegn."),
    ("li", "Tekster i {krøllede parenteser} udfyldes af spillet og skal blive stående."),
]


def is_title_row(r):
    who = r["Hvem / hvad"]
    return who.endswith(": navn") or who in ("Personens navn", "Rummets navn")


def blocks_for(sections):
    """Turn a chapter's rows into reading blocks: ('h3', t) / ('head', t) / ('title', row) / ('line', row)."""
    out = []
    for title, rows in sections:
        if not rows:
            continue
        out.append(("h3", title))
        last = None
        for r in rows:
            who, where = r["Hvem / hvad"], r["Hvor"]
            if is_title_row(r):
                out.append(("title", r))
                last = None
                continue
            if "»: knaptekst" in who:
                out.append(("line", r))
                continue
            head = who if (where in title or "›" in where or where in who) else f"{where}: {who}"
            if head != last:
                out.append(("head", head))
            last = head
            out.append(("line", r))
    return out


def line_label(r):
    who = r["Hvem / hvad"]
    if is_title_row(r):
        return {"Personens navn": "Person: ", "Rummets navn": "Rum: "}.get(who, who[:-6] + ": ")
    if "»: knaptekst" in who:
        return "knap: "
    return ""


def export(_args):
    OUT_DIR.mkdir(exist_ok=True)
    ui = json.loads(UI_FILE.read_text(encoding="utf-8"))
    sheets = [("00", collect_ui(ui))]
    doc = []          # (kind, payload) in reading order
    for p, text, data, spans in chapter_sources():
        sections, rows = collect_chapter(data, text)
        missing = [r["Sti"] for r in rows if parse_path(r["Sti"]) not in spans]
        if missing:
            sys.exit(f"internal: no span for {missing[:3]} in {p.name}")
        sheets.append((f"{data['order']:02d}", rows))
        doc.append(("h2", f"Kapitel {data['order']:02d} — {data['title']}"))
        doc.append(("meta", f"{data['place']} · {data['date']} · kilde: docs/chapters/{p.name}"))
        rs = research_sections(text)
        if rs:
            doc.append(("research", rs))
        doc += blocks_for(sections)
    doc.append(("h2", "Brugerflade: menuer, knapper og beskeder"))
    doc += [("line", r) for r in sheets[0][1]]
    total = sum(len(r) for _, r in sheets)

    write_md(OUT_DIR / "SPOR-tekster.md", doc)
    write_xlsx(OUT_DIR / "SPOR-tekster.xlsx", sheets)
    made = ["SPOR-tekster.md", "SPOR-tekster.xlsx"]
    if write_docx(OUT_DIR / "SPOR-tekster.docx", doc):
        made.append("SPOR-tekster.docx")
    print(f"  ✓ {total} tekster → " + ", ".join("proofreading/" + m for m in made))


def write_md(path: Path, doc):
    md = ["# SPOR — alle spillets tekster til korrektur og faktatjek", ""]
    for kind, t in INTRO:
        md.append(("- " if kind == "li" else "") + t)
        md.append("" if kind == "p" else None)
    md = [m for m in md if m is not None] + [""]
    for kind, x in doc:
        if kind in ("h2", "h3"):
            md += ["", ("## " if kind == "h2" else "### ") + x, ""]
        elif kind == "meta":
            md += [f"*{x}*", ""]
        elif kind == "research":
            md += ["<details><summary>Kildegrundlag (vises ikke i spillet)</summary>", "",
                   re.sub(r"^## ", "#### ", x, flags=re.M), "", "</details>", ""]
        elif kind == "head":
            md += [f"*{x}*  "]
        elif kind == "title":
            md += ["", f"**{line_label(x)}{x['Tekst']}** `{x['ID']}`" + (" ◆" if x["Faktatekst"] else "") + "  "]
        else:
            mark = "◆ " if x["Faktatekst"] else ""
            md.append(f"`{x['ID']}` {line_label(x)}{mark}{x['Tekst']}  ")
    path.write_text("\n".join(md) + "\n", encoding="utf-8")


def write_docx(path: Path, doc) -> bool:
    """A reading copy for Word / Google Docs (comments and track changes work there). Optional."""
    try:
        from docx import Document
        from docx.shared import Pt, RGBColor
    except ImportError:
        print("  · skipping .docx (pip install python-docx to get a Word reading copy)")
        return False
    d = Document()
    st = d.styles["Normal"]
    st.font.name, st.font.size = "Calibri", Pt(11)
    st.paragraph_format.space_after = Pt(2)
    grey = RGBColor(0x88, 0x88, 0x88)
    d.add_heading("SPOR — alle spillets tekster til korrektur og faktatjek", 0)
    for kind, t in INTRO:
        d.add_paragraph(t, style="List Bullet" if kind == "li" else None)
    for kind, x in doc:
        if kind == "h2":
            d.add_page_break()
            d.add_heading(x, 1)
        elif kind == "h3":
            d.add_heading(x, 2)
        elif kind == "meta":
            d.add_paragraph().add_run(x).italic = True
        elif kind == "research":
            d.add_heading("Kildegrundlag (vises ikke i spillet)", 3)
            for para in re.split(r"\n\s*\n", x):
                para = re.sub(r"\s*\n\s*", " ", para.strip())
                if para.startswith("## "):
                    d.add_heading(para[3:], 4)
                elif para:
                    r = d.add_paragraph().add_run(para)
                    r.font.size, r.font.color.rgb = Pt(9), RGBColor(0x55, 0x55, 0x55)
        elif kind == "head":
            p = d.add_paragraph()
            p.add_run(x).italic = True
        elif kind == "title":
            p = d.add_paragraph()
            p.paragraph_format.space_before = Pt(8)
            p.add_run(line_label(x) + x["Tekst"]).bold = True
            r = p.add_run("  " + x["ID"] + (" ◆" if x["Faktatekst"] else ""))
            r.font.size, r.font.color.rgb = Pt(8), grey
        else:
            p = d.add_paragraph()
            r = p.add_run(x["ID"] + "  ")
            r.font.size, r.font.color.rgb = Pt(8), grey
            if line_label(x):
                p.add_run(line_label(x)).italic = True
            if x["Faktatekst"]:
                p.add_run("◆ ").font.color.rgb = RGBColor(0xB0, 0x80, 0x10)
            p.add_run(x["Tekst"])
    d.save(path)
    return True


def write_xlsx(path: Path, sheets):
    try:
        from openpyxl import Workbook
        from openpyxl.styles import Alignment, Font, PatternFill
    except ImportError:
        sys.exit("export needs openpyxl: pip install openpyxl")
    wb = Workbook()
    info = wb.active
    info.title = "Vejledning"
    info.sheet_properties.tabColor = "C9A227"
    for line in ["SPOR — korrektur og faktatjek",
                 "",
                 "Hvert faneblad er et kapitel (00 = menuer og knapper). Én række = én tekst i spillet, i den rækkefølge man møder den.",
                 "Skriv den rettede tekst i kolonnen «Rettelse» (hele teksten, ikke kun ordet). Lad den stå tom, hvis teksten er i orden.",
                 "Spørgsmål, tvivl og faktatjek-fund skrives i «Kommentar».",
                 "«Faktatekst» = JA: navne, datoer, noter og konklusioner. De skal kunne holdes op mod kildegrundlaget i SPOR-tekster.md.",
                 "[DOKUMENTERET] / [FORTOLKNING] / [FAMILIEOPLYSNING] er en del af teksten: tjek at mærket passer.",
                 "Tekster i {krøllede parenteser} udfyldes af spillet og skal blive stående.",
                 "Ret ikke kolonnerne ID, Tekst og Sti: de bruges til at sætte rettelserne ind i spillet igen."]:
        info.append([line])
    info["A1"].font = Font(bold=True, size=14)
    info.column_dimensions["A"].width = 120
    widths = {"ID": 11, "Kapitel": 22, "Hvor": 24, "Hvem / hvad": 26, "Faktatekst": 9,
              "Tekst": 70, "Rettelse": 50, "Kommentar": 40, "Sti": 30}
    yellow = PatternFill("solid", fgColor="FFF6D5")
    for name, rows in sheets:
        ws = wb.create_sheet(name)
        ws.append(HEADERS)
        for c in ws[1]:
            c.font = Font(bold=True)
        for r in rows:
            ws.append([r[h] for h in HEADERS])
        for i, h in enumerate(HEADERS):
            col = ws.cell(row=1, column=i + 1).column_letter
            ws.column_dimensions[col].width = widths[h]
            for cell in ws[col][1:]:
                cell.alignment = Alignment(wrap_text=True, vertical="top")
                if h == "Rettelse":
                    cell.fill = yellow
        ws.freeze_panes = "A2"
        ws.auto_filter.ref = ws.dimensions
    wb.save(path)


# ---------------------------------------------------------------- apply
def read_rows(path: Path):
    if path.suffix.lower() in (".xlsx", ".xlsm"):
        from openpyxl import load_workbook
        wb = load_workbook(path, read_only=True, data_only=True)
        for ws in wb.worksheets:
            it = ws.iter_rows(values_only=True)
            head = next(it, None)
            if not head or "Rettelse" not in head:
                continue
            idx = {h: i for i, h in enumerate(head) if h}
            for vals in it:
                yield {h: ("" if vals[i] is None else str(vals[i])) for h, i in idx.items() if i < len(vals)}
    else:
        with path.open(encoding="utf-8-sig", newline="") as f:
            sample = f.read(4096)
            f.seek(0)
            dialect = csv.Sniffer().sniff(sample, delimiters=",;\t")
            yield from csv.DictReader(f, dialect=dialect)


def apply(args):
    files = {}
    for p, text, data, spans in chapter_sources():
        files[data["id"]] = {"path": p, "text": text, "data": data, "spans": spans, "edits": []}
    t, d, sp = load_source(UI_FILE)
    files["ui"] = {"path": UI_FILE, "text": t, "data": d, "spans": sp, "edits": []}

    def get(data, path):
        for k in path:
            data = data[k]
        return data

    applied, problems = 0, []
    for r in read_rows(Path(args.file)):
        new = (r.get("Rettelse") or "").strip()
        if not new:
            continue
        rid, old, sti = r.get("ID", ""), r.get("Tekst", ""), r.get("Sti", "")
        f = files.get(rid.rsplit("-", 1)[0])
        if not f:
            problems.append(f"{rid}: unknown chapter")
            continue
        path = parse_path(sti)
        if path not in f["spans"] or get(f["data"], path) != old:
            # the file changed since the export: find the same text elsewhere in it
            hits = [q for q in f["spans"] if get(f["data"], q) == old]
            if len(hits) != 1:
                problems.append(f"{rid}: the text has changed since the export ({len(hits)} matches) — fix by hand: «{old[:60]}»")
                continue
            path = hits[0]
        if new == old:
            continue
        targets = [path]
        # keep the puzzle answer key and speaker names in step with the text
        if len(path) >= 4 and path[-2] == "options" and path[-4] == "blanks":
            ck = path[:-2] + ("correct",)
            if get(f["data"], ck) == old:
                targets.append(ck)
        if path[-1] == "name" and "npcs" in path:
            targets += [q for q in f["spans"] if q[-1] in ("who", "successWho", "sayWho") and get(f["data"], q) == old]
        for q in targets:
            f["edits"].append((f["spans"][q], new, rid, q))
        applied += 1
        print(f"  · {rid}: «{old[:50]}» → «{new[:50]}»" + (f" (+{len(targets) - 1} linked)" if len(targets) > 1 else ""))

    for f in files.values():
        if not f["edits"]:
            continue
        text = f["text"]
        seen = set()
        for (a, b), new, rid, q in sorted(f["edits"], key=lambda e: -e[0][0]):
            if (a, b) in seen:
                problems.append(f"{rid}: two corrections for the same text — only the last one was kept")
                continue
            seen.add((a, b))
            text = text[:a] + json.dumps(new, ensure_ascii=False) + text[b:]
        if not args.dry_run:
            f["path"].write_text(text, encoding="utf-8")
    print(f"  ✓ {applied} correction(s) {'checked (dry run)' if args.dry_run else 'written'}")
    for p in problems:
        print(f"  ⚠ {p}")
    if applied and not args.dry_run:
        print("  → now run: python3 tools/build_chapters.py   (validates and rebuilds docs/content.js)")
    if problems:
        sys.exit(1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("export")
    a = sub.add_parser("apply")
    a.add_argument("file", help="the returned .xlsx (or .csv) sheet")
    a.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    (export if args.cmd == "export" else apply)(args)


if __name__ == "__main__":
    main()

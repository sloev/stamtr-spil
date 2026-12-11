#!/usr/bin/env python3
"""Render SPOR prompt NPC pixel-map JSON files as exact 8x PNG sheets."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw

SCALE = 8
BG = (255, 0, 255)

def rgb(value):
    return tuple(int(value[i:i+2], 16) for i in (1, 3, 5))

def render(path: Path):
    data = json.loads(path.read_text(encoding="utf-8"))
    cw, ch = data["cell"]
    cols, rows = data["grid"]
    assert len(data["frames"]) == cols * rows, path
    palette = {key: rgb(value) for key, value in data["palette"].items()}
    sheet = Image.new("RGB", (cw * cols, ch * rows), BG)
    for index, frame in enumerate(data["frames"]):
        assert len(frame["rows"]) == ch, (path, frame["name"])
        ox, oy = (index % cols) * cw, (index // cols) * ch
        for y, row in enumerate(frame["rows"]):
            assert len(row) == cw, (path, frame["name"], y)
            for x, char in enumerate(row):
                if char != ".":
                    assert char in palette, (path, frame["name"], char)
                    sheet.putpixel((ox + x, oy + y), palette[char])
    target = path.with_suffix(".png")
    sheet.resize((sheet.width * SCALE, sheet.height * SCALE), Image.Resampling.NEAREST).save(target, optimize=True)
    return target, sheet

def main():
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("assets/spritesheets/npc")
    previews = []
    for path in sorted(root.glob("*.json")):
        target, sheet = render(path)
        previews.append((path.stem, sheet))
        print(f"{target}: {sheet.width * SCALE}x{sheet.height * SCALE}")
    if previews:
        margin, label_h, gap = 12, 14, 12
        w = max(im.width * 4 for _, im in previews) + margin * 2
        h = sum(im.height * 4 + label_h + gap for _, im in previews) + margin
        contact = Image.new("RGB", (w, h), (35, 35, 42))
        draw = ImageDraw.Draw(contact)
        y = margin
        for name, im in previews:
            draw.text((margin, y), name.upper(), fill=(240, 240, 240))
            y += label_h
            contact.paste(im.resize((im.width * 4, im.height * 4), Image.Resampling.NEAREST), (margin, y))
            y += im.height * 4 + gap
        contact.save(root / "npc_contact_sheet.png", optimize=True)
        print(root / "npc_contact_sheet.png")

if __name__ == "__main__":
    main()

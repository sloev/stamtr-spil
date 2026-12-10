#!/usr/bin/env python3
"""Snap a generated magenta-key spritesheet onto an exact game-pixel grid.

Samples each target game pixel from the source (box average), keys near-magenta
to transparent, and snaps every other colour to the nearest allowed palette
entry. Output is nearest-neighbour blocks so tools/import_sheet.py can sample
cell centres.
"""
import argparse
from pathlib import Path

from PIL import Image

MAGENTA = (255, 0, 255)


def parse_hex(value: str):
    value = value.strip().lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def is_key(rgb, tol=70):
    r, g, b = rgb
    return r > 170 and b > 170 and g < 90 and abs(r - b) < tol and (r + b) / 2 - g > 80


def dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2


def snap(rgb, palette):
    if is_key(rgb):
        return MAGENTA
    # Pink fringe from anti-aliased magenta edges.
    if rgb[0] > 140 and rgb[2] > 120 and rgb[1] < 100 and rgb[0] > rgb[1] + 40 and rgb[2] > rgb[1] + 20:
        return MAGENTA
    best = palette[0]
    best_d = dist2(rgb, best)
    for color in palette[1:]:
        d = dist2(rgb, color)
        if d < best_d:
            best, best_d = color, d
    return best


def cell_sample(im, box, gw, gh):
    """Return a gw×gh RGB image, one sample per game pixel, key-aware."""
    x0, y0, x1, y1 = box
    src = im.crop((x0, y0, x1, y1)).convert("RGB")
    sw, sh = src.size
    px = src.load()
    out = Image.new("RGB", (gw, gh), MAGENTA)
    op = out.load()
    for gy in range(gh):
        sy0 = int(gy * sh / gh)
        sy1 = max(sy0 + 1, int((gy + 1) * sh / gh))
        for gx in range(gw):
            sx0 = int(gx * sw / gw)
            sx1 = max(sx0 + 1, int((gx + 1) * sw / gw))
            acc = [0, 0, 0]
            n = 0
            for y in range(sy0, sy1):
                for x in range(sx0, sx1):
                    c = px[x, y]
                    if is_key(c):
                        continue
                    acc[0] += c[0]
                    acc[1] += c[1]
                    acc[2] += c[2]
                    n += 1
            if n == 0:
                op[gx, gy] = MAGENTA
            else:
                op[gx, gy] = (acc[0] // n, acc[1] // n, acc[2] // n)
    return out


def normalize(src: Image.Image, cols, rows, cell_w, cell_h, block, palette):
    src = src.convert("RGB")
    game = Image.new("RGB", (cols * cell_w, rows * cell_h), MAGENTA)
    sw, sh = src.size
    for row in range(rows):
        for col in range(cols):
            box = (
                int(col * sw / cols),
                int(row * sh / rows),
                int((col + 1) * sw / cols),
                int((row + 1) * sh / rows),
            )
            cell = cell_sample(src, box, cell_w, cell_h)
            cp = cell.load()
            for y in range(cell_h):
                for x in range(cell_w):
                    cp[x, y] = snap(cp[x, y], palette)
            game.paste(cell, (col * cell_w, row * cell_h))
    return game.resize((game.width * block, game.height * block), Image.Resampling.NEAREST)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("src")
    p.add_argument("dst")
    p.add_argument("--grid", required=True, help="colsxrows, e.g. 2x2")
    p.add_argument("--cell", required=True, help="game pixels, e.g. 128x96")
    p.add_argument("--block", type=int, required=True)
    p.add_argument("--palette", required=True, help="comma-separated #hex")
    args = p.parse_args()
    cols, rows = (int(v) for v in args.grid.lower().split("x"))
    cell_w, cell_h = (int(v) for v in args.cell.lower().split("x"))
    palette = [parse_hex(c) for c in args.palette.split(",") if c.strip()]
    sheet = normalize(Image.open(args.src), cols, rows, cell_w, cell_h, args.block, palette)
    Path(args.dst).parent.mkdir(parents=True, exist_ok=True)
    sheet.save(args.dst, optimize=True)
    print(f"{args.dst}: {sheet.size[0]}x{sheet.size[1]}")


if __name__ == "__main__":
    main()

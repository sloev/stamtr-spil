#!/usr/bin/env python3
"""Turn a generated spritesheet PNG into SPOR pixel maps.

SPOR draws every sprite from pixel maps: arrays of strings where each
character is one game pixel and names a palette colour ('.' = transparent).
Image generators can't hit 16x24 exactly, so the prompts in
docs/SPRITESHEET_PROMPTS.md ask for the sheet drawn on a grid where one
game pixel is an S x S block (default 8) on a flat magenta (#FF00FF)
background. This script samples the centre of every block, snaps it to the
nearest palette colour and prints the frames as JS, ready to paste into
sprites.js (NPC bases), docs/rooms/critters.js CRIT (critters) or docs/rooms/props.js PROPS/set-pieces.

  python3 tools/import_sheet.py sheet.png --cell 16x24 --grid 6x3 \
      --palette npc --names idle,blink,breathe,walk0,...  [--scale 8]
  python3 tools/import_sheet.py sheet.png --cell 16x9 --grid 4x1 \
      --palette "w=#a85a3c,W=#84442e,k=#141010" --names idle,walk,graze,chew

--palette takes a preset (npc) or letter=hex pairs. Pixels within
--tol (RGB distance, default 60) of magenta, or with alpha < 128, become
'.'. Pixels far from every palette colour are reported, so a sheet that
drifted off-palette is caught instead of silently recoloured.
--preview out.png writes the imported frames back at x8 for checking.
"""
import argparse
import sys

from PIL import Image

PRESETS = {
    # NPC key colours: the engine recolours h/s/c/C/a/b/d per NPC (`look`).
    'npc': 'h=#3a2c20,s=#e0b090,e=#1a1410,c=#4a5a44,C=#36432f,d=#2a3426,'
           'a=#a85040,b=#2a2018,w=#e8e8f0',
}
KEY = (255, 0, 255)


def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def parse_palette(spec):
    spec = PRESETS.get(spec, spec)
    pal = {}
    for part in spec.split(','):
        k, v = part.split('=')
        pal[k.strip()] = hexrgb(v.strip())
    return pal


def dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('png')
    ap.add_argument('--cell', required=True, help='frame size in game px, WxH')
    ap.add_argument('--grid', required=True, help='columns x rows of frames')
    ap.add_argument('--scale', type=float, default=0, help='screen px per game px (0 = derive from image size)')
    ap.add_argument('--palette', required=True)
    ap.add_argument('--names', default='', help='comma-separated frame names (row-major)')
    ap.add_argument('--tol', type=float, default=60)
    ap.add_argument('--preview', default='')
    a = ap.parse_args()

    fw, fh = map(int, a.cell.lower().split('x'))
    cols, rows = map(int, a.grid.lower().split('x'))
    pal = parse_palette(a.palette)
    im = Image.open(a.png).convert('RGBA')
    # Sample block centres with separate x/y steps, so a generator that drew
    # the sheet a few px too wide or short still lands on the right blocks.
    sx = a.scale or im.width / (fw * cols)
    sy = a.scale or im.height / (fh * rows)
    names = [n for n in a.names.split(',') if n] or [str(i) for i in range(cols * rows)]

    frames, off = [], 0
    for fi in range(min(len(names), cols * rows)):
        cx, cy = fi % cols, fi // cols
        out = []
        for y in range(fh):
            row = ''
            for x in range(fw):
                px = im.getpixel((int((cx * fw + x + 0.5) * sx), int((cy * fh + y + 0.5) * sy)))
                rgb = px[:3]
                if px[3] < 128 or dist(rgb, KEY) < a.tol:
                    row += '.'
                    continue
                k, d = min(((k, dist(rgb, c)) for k, c in pal.items()), key=lambda t: t[1])
                if d > a.tol:
                    off += 1
                row += k
            out.append(row)
        frames.append((names[fi], out))

    if off:
        print(f'// warning: {off} pixels were > {a.tol} from every palette colour (snapped anyway)', file=sys.stderr)
    for name, out in frames:
        print(f"  {name}: [")
        print(',\n'.join(f"    '{r}'" for r in out))
        print('  ],')

    if a.preview:
        P = 8
        pv = Image.new('RGBA', (fw * len(frames) * P + (len(frames) - 1) * P, fh * P), (0, 0, 0, 0))
        for i, (_, out) in enumerate(frames):
            for y, r in enumerate(out):
                for x, ch in enumerate(r):
                    if ch != '.':
                        pv.paste(pal[ch] + (255,), ((i * (fw + 1) + x) * P, y * P, (i * (fw + 1) + x + 1) * P, (y + 1) * P))
        pv.save(a.preview)


if __name__ == '__main__':
    main()

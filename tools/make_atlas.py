#!/usr/bin/env python3
"""SPOR character atlas generator.

Single source of truth for the player sprite (Johannes, 12x20, side view).
Emits, from the frame definitions below:
  - docs/atlas.png    (all frames on one row, 12x20 cells)
  - docs/atlas.json   (frame rects + pixel maps + palette + anims)
  - shots/atlas_preview.png (x10 preview for visual inspection, when a shots dir exists)
  - patches the ATLAS blocks inside docs/sprites.js

Walk cycle (8 frames, ~9 fps at 74 px/s movement):
  contact A, down A, pass A, up A, contact B, down B, pass B, up B.
  Far leg = 'C' (dark), near leg = 'b' (light) so the two strides read apart.
  Bob is baked: LOW frames have a 14-row body + 6-row legs,
  HIGH frames a 13-row body + 7-row legs (body rides 1px higher).

Usage:  python3 tools/make_atlas.py
"""
import json
import os
import re

from PIL import Image

# Repo layout: <root>/tools/make_atlas.py -> docs at <root>/docs.
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DOCS = os.path.join(ROOT, 'docs')
SHOTS = os.path.join(ROOT, 'shots')

FW, FH = 12, 20

# Johannes palette — must match the colors entry in sprites.js exactly.
PALETTE = {
    'h': (46, 32, 24, 255),      # hair
    's': (232, 176, 136, 255),   # skin
    'e': (26, 20, 16, 255),      # eye
    'c': (61, 81, 102, 255),     # cloth
    'C': (44, 60, 76, 255),      # cloth dark / far leg
    'a': (168, 80, 64, 255),     # accent scarf
    'b': (90, 64, 48, 255),      # boots / near leg
    'o': (20, 20, 28, 255),      # shoes, outline dark
    'w': (200, 184, 144, 255),   # white detail
}

# ---- body blocks (shared by all frames) ------------------------------------
BODY14 = [  # head + torso, 14 rows (rows 0-13) — LOW body
    '....hhhh....',
    '...hhhhhh...',
    '..hhhhhhhh..',
    '..hhssssss..',
    '..hhsse.s...',
    '..hhsssssss.',
    '...hssssss..',
    '...aaaaaa...',
    '..cccccccc..',
    '.cccccccccc.',
    '.cccccccccc.',
    '.cccccccccc.',
    '.cccccccccc.',
    '..cccccc....',
]
BLINK_ROW4 = '..hhssss.s..'  # eye closed

REACH_TORSO = [  # replaces torso rows 8-13 for the reach frame
    '..cccccccc..',
    '.ccccccccccs',
    '.ccccccccsss',
    '.cccccccc...',
    '.ccccccc....',
    '..ccccc.....',
]

# ---- leg sets (6 rows = LOW, 7 rows = HIGH) ---------------------------------
IDLE_LEGS = [
    '..CC..bb....',
    '..CC..bb....',
    '..CC..bb....',
    '..CC..bb....',
    '..CC..bb....',
    '..oo..oo....',
]
CONTACT_A = [  # far leg trails back, near leg strikes forward
    '...CC...bb..',
    '...CC....bb.',
    '..CC.....bb.',
    '..CC......bb',
    '.CC.......bb',
    '.oo.......oo',
]
DOWN_A = [  # weight lands on near leg, feet gather under body
    '...CC.bb....',
    '...CC.bb....',
    '...CC..bb...',
    '...CC..bb...',
    '...CC..bb...',
    '...oo..oo...',
]
PASS_A = [  # support = near leg under body; far leg lifted, trailing
    '...CC.bb....',
    '...CC.bb....',
    '..CC.bb.....',
    '..CC.bb.....',
    '..oo.bb.....',
    '.....bb.....',
    '.....oo.....',
]
UP_A = [  # far leg sweeps forward, foot hovering clear of support foot
    '...CC.bb....',
    '....CC.bb...',
    '....CC.bb...',
    '.....CC.bb..',
    '......CC.bb.',
    '.......oo...',
    '.....oo.....',
]
CONTACT_B = [  # mirror stride: far leg strikes, near leg trails
    '...bb...CC..',
    '...bb....CC.',
    '..bb.....CC.',
    '..bb......CC',
    '.bb.......CC',
    '.oo.......oo',
]
DOWN_B = [
    '...bb.CC....',
    '...bb.CC....',
    '...bb..CC...',
    '...bb..CC...',
    '...bb..CC...',
    '...oo..oo...',
]
PASS_B = [  # support = far leg; near leg lifted, trailing
    '...bb.CC....',
    '...bb.CC....',
    '..bb.CC.....',
    '..bb.CC.....',
    '..oo.CC.....',
    '.....CC.....',
    '.....oo.....',
]
UP_B = [
    '...bb.CC....',
    '....bb.CC...',
    '....bb.CC...',
    '.....bb.CC..',
    '......bb.CC.',
    '.......oo...',
    '.....oo.....',
]

# ---- frames -----------------------------------------------------------------
def frame(body, legs, blink=False, reach=False):
    if blink:
        body = list(body)
        body[4] = BLINK_ROW4
    if reach:
        body = list(body[:8]) + REACH_TORSO
    rows = list(body) + list(legs)
    assert len(rows) == FH, len(rows)
    for r in rows:
        assert len(r) == FW, (r, len(r))
    return rows

FRAMES = [
    ('idle',    frame(BODY14, IDLE_LEGS)),
    ('blink',   frame(BODY14, IDLE_LEGS, blink=True)),
    ('walk-0',  frame(BODY14, CONTACT_A)),
    ('walk-1',  frame(BODY14, DOWN_A)),
    ('walk-2',  frame(BODY14[:13], PASS_A)),
    ('walk-3',  frame(BODY14[:13], UP_A)),
    ('walk-4',  frame(BODY14, CONTACT_B)),
    ('walk-5',  frame(BODY14, DOWN_B)),
    ('walk-6',  frame(BODY14[:13], PASS_B)),
    ('walk-7',  frame(BODY14[:13], UP_B)),
    ('reach',   frame(BODY14, IDLE_LEGS, reach=True)),
]
WALK = [2, 3, 4, 5, 6, 7, 8, 9]


def build_atlas_json():
    frames = []
    for i, (name, rows) in enumerate(FRAMES):
        frames.append({'name': name, 'x': i * FW, 'y': 0, 'w': FW, 'h': FH, 'map': rows})
    return {
        'meta': {'image': 'atlas.png', 'size': {'w': len(FRAMES) * FW, 'h': FH},
                 'frameW': FW, 'frameH': FH, 'fps': 9},
        'palette': {k: '#%02x%02x%02x' % v[:3] for k, v in PALETTE.items()},
        'anims': {'idle': [0], 'blink': [1], 'walk': WALK, 'reach': [10]},
        'frames': frames,
    }


def write_png(atlas):
    w, h = atlas['meta']['size']['w'], atlas['meta']['size']['h']
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    px = img.load()
    for f in atlas['frames']:
        for y, row in enumerate(f['map']):
            for x, ch in enumerate(row):
                if ch in PALETTE:
                    px[f['x'] + x, f['y'] + y] = PALETTE[ch]
    img.save(os.path.join(DOCS, 'atlas.png'))
    # x10 preview for visual inspection — only when a shots dir already exists
    if not os.path.isdir(SHOTS):
        return
    big = img.resize((w * 10, h * 10), Image.NEAREST)
    prev = Image.new('RGBA', (big.width + len(FRAMES) - 1, big.height), (24, 24, 34, 255))
    for i in range(len(FRAMES)):
        prev.paste(big.crop((i * FW * 10, 0, (i + 1) * FW * 10, big.height)), (i * (FW * 10 + 1), 0))
    os.makedirs(SHOTS, exist_ok=True)
    prev.save(os.path.join(SHOTS, 'atlas_preview.png'))


def patch_sprites():
    path = os.path.join(DOCS, 'sprites.js')
    src = open(path, encoding='utf-8').read()
    js_frames = ',\n'.join(
        '    [ /* %d %s */\n%s\n    ]' % (i, name,
            ',\n'.join("      '%s'" % r for r in rows))
        for i, (name, rows) in enumerate(FRAMES))
    block = (
        '  /* ==== ATLAS:BEGIN — generated by tools/make_atlas.py; do not hand-edit ==== */\n'
        '  // Johannes: 12 wide x 20 tall, side view facing right.\n'
        '  // frames: 0 idle, 1 blink, 2..9 walk cycle, 10 reach\n'
        '  const JOHANNES = [\n%s\n  ];\n'
        '  /* ==== ATLAS:END ==== */' % js_frames)
    entry = (
        '    /* ==== ATLAS-ENTRY:BEGIN — generated by tools/make_atlas.py ==== */\n'
        '    johannes: {\n'
        '      frames: JOHANNES.map(compile),\n'
        '      colors: {\n'
        "        h: '#2e2018', s: '#e8b088', e: '#1a1410',\n"
        "        c: '#3d5166', C: '#2c3c4c', a: '#a85040', b: '#5a4030', o: '#14141c',\n"
        "        w: '#c8b890'\n"
        '      },\n'
        '      walkFrames: [%s],\n'
        "      idx: { idle: 0, blink: 1, reach: 10, walk: [%s] }\n"
        '    },\n'
        '    /* ==== ATLAS-ENTRY:END ==== */' % (', '.join(map(str, WALK)), ', '.join(map(str, WALK))))
    src, n1 = re.subn(r'  /\* ==== ATLAS:BEGIN.*?ATLAS:END ==== \*/', block.replace('\\', '\\\\'), src, flags=re.S)
    src, n2 = re.subn(r'    /\* ==== ATLAS-ENTRY:BEGIN.*?ATLAS-ENTRY:END ==== \*/', entry.replace('\\', '\\\\'), src, flags=re.S)
    assert n1 == 1 and n2 == 1, (n1, n2)
    open(path, 'w', encoding='utf-8').write(src)
    return n1, n2


if __name__ == '__main__':
    atlas = build_atlas_json()
    with open(os.path.join(DOCS, 'atlas.json'), 'w', encoding='utf-8') as f:
        json.dump(atlas, f, indent=1)
    write_png(atlas)
    n1, n2 = patch_sprites()
    print('atlas.png  %dx%d, %d frames' % (atlas['meta']['size']['w'], atlas['meta']['size']['h'], len(FRAMES)))
    print('atlas.json written; sprites.js patched (blocks: %d/%d)' % (n1, n2))

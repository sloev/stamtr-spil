#!/usr/bin/env python3
"""SPOR character atlas generator.

Single source of truth for the player sprite (Johannes, 12x20, side view
facing right). Emits, from the frame definitions below:
  - docs/atlas.json   (frame rects + pixel maps + palette + anims, with the
                       sprite sheet PNG embedded as a data URI)
  - shots/atlas_preview.png (x10 preview for visual inspection, when a shots dir exists)
  - patches the ATLAS blocks inside docs/sprites.js (frames + colours)

Design rules (checked by validate() below):
  - every frame is exactly 12x20 and uses only palette characters
  - no transparent holes inside the head (face is solid skin)
  - both legs use the trouser colours (near 't', far 'T'); shoes 'o'
  - every leg pixel run ends in a shoe; at least one shoe touches row 19

Walk cycle (8 frames, frame advance is distance-synced in the engine):
  contact A, down A, pass A, up A, contact B, down B, pass B, up B.
  A = near leg leads, B = far leg leads (same poses with t/T swapped).
  "down" frames lower the whole body by 1 px (bent knees) so the head bobs.
  The near arm swings opposite to the near leg.

Usage:  python3 tools/make_atlas.py
"""
import base64
import io
import json
import os
import re

from PIL import Image

# Repo layout: <root>/tools/make_atlas.py -> docs at <root>/docs.
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DOCS = os.path.join(ROOT, 'docs')
SHOTS = os.path.join(ROOT, 'shots')

FW, FH = 12, 20

# Johannes palette. sprites.js gets the same colours (patched below).
PALETTE = {
    'h': (46, 32, 24, 255),      # hair
    's': (232, 176, 136, 255),   # skin
    'e': (26, 20, 16, 255),      # eye
    'c': (61, 81, 102, 255),     # coat
    'C': (44, 60, 76, 255),      # coat shadow / near arm
    'a': (168, 80, 64, 255),     # scarf
    't': (98, 78, 60, 255),      # trousers, near leg
    'T': (70, 54, 42, 255),      # trousers, far leg (shaded)
    'o': (20, 20, 28, 255),      # shoes
}

# ---- head (rows 0-7) -----------------------------------------------------------
HEAD = [
    '...hhhhh....',
    '...hhhhhh...',
    '..hhhhhhhh..',
    '..hhhsssss..',
    '..hhsssess..',
    '..hhsssssss.',   # nose
    '..hhsssss...',   # fuller hair falling past the ear
    '...aaaaaa...',   # scarf
]
BLINK_ROW4 = '..hhssssss..'  # eye closed

# The scarf tail hangs just below the neck (torso rows 1-2, front chest) —
# a short flap with a tapered tip, so it reads as clothing, not a slab.
def with_tail(rows):
    out = []
    for i, r in enumerate(rows):
        if i == 1 and len(r) == 12 and r[8:10] == 'cc':
            r = r[:8] + 'aa' + r[10:]
        elif i == 2 and len(r) == 12 and r[9] == 'c':
            r = r[:9] + 'a' + r[10:]
        out.append(r)
    return out

# ---- torso (rows 8-13) with the near arm in different swing positions -------------
TORSO_MID = with_tail([
    '..cccccccc..',
    '..cccCCccc..',
    '..cccCCccc..',
    '..cccCCccc..',
    '..cccCCccc..',
    '..cccssccc..',   # hand at the hip
])
TORSO_FWD = with_tail([
    '..cccccccc..',
    '..cccCCccc..',
    '..ccccCCcc..',
    '..cccccCCc..',
    '..ccccccCss.',   # hand swung forward
    '..cccccccc..',
])
TORSO_BACK = with_tail([
    '..cccccccc..',
    '..cccCCccc..',
    '..ccCCcccc..',
    '..cCCccccc..',
    '.ssccccccc..',   # hand swung back
    '..cccccccc..',
])
TORSO_REACH = [
    '..cccccccc..',
    '..ccccCCCss.',   # arm stretched out to touch/take
    '..cccccccc..',
    '..cccccccc..',
    '..cccccccc..',
    '..cccccccc..',
]

# ---- legs: 6 rows (rows 14-19) or 5 rows (rows 15-19, body lowered) ----------------
IDLE_LEGS = [
    '....TTtt....',
    '....TTtt....',
    '....TTtt....',
    '....TTtt....',
    '....TTtt....',
    '....ooooo...',
]
CONTACT = [  # near leg strikes forward, far leg trails
    '....TTtt....',
    '...TT..tt...',
    '...TT..tt...',
    '..TT....tt..',
    '..TT....tt..',
    '..oo....ooo.',
]
DOWN = [  # 5 rows: weight on the near leg, far heel lifting
    '....TTtt....',
    '...TT.tt....',
    '..TT..tt....',
    '.oo...tt....',
    '......ooo...',
]
PASS = [  # near leg straight under the body, far foot passing, lifted
    '....TTtt....',
    '....TTtt....',
    '....TTtt....',
    '....TTtt....',
    '....oott....',
    '......ooo...',
]
UP = [  # near leg pushes off behind, far leg swings forward, foot still lifted
    '....ttTT....',
    '...tt..TT...',
    '...tt..TT...',
    '..tt....TT..',
    '..tt....ooo.',
    '..oo........',
]


def swap_legs(rows):
    """Same pose with the other leg leading (near 't' <-> far 'T')."""
    return [r.replace('t', '#').replace('T', 't').replace('#', 'T') for r in rows]


# ---- frames -----------------------------------------------------------------
def frame(torso, legs, blink=False):
    head = list(HEAD)
    if blink:
        head[4] = BLINK_ROW4
    body = head + list(torso)
    if len(legs) == 5:            # bent knees: whole body 1 px lower
        rows = ['.' * FW] + body + list(legs)
    else:
        rows = body + list(legs)
    assert len(rows) == FH, len(rows)
    for r in rows:
        assert len(r) == FW, (r, len(r))
    return rows


FRAMES = [
    ('idle',    frame(TORSO_MID, IDLE_LEGS)),
    ('blink',   frame(TORSO_MID, IDLE_LEGS, blink=True)),
    ('walk-0',  frame(TORSO_BACK, CONTACT)),              # near leg forward, arm back
    ('walk-1',  frame(TORSO_MID, DOWN)),
    ('walk-2',  frame(TORSO_MID, PASS)),
    ('walk-3',  frame(TORSO_FWD, UP)),
    ('walk-4',  frame(TORSO_FWD, swap_legs(CONTACT))),   # far leg forward, arm forward
    ('walk-5',  frame(TORSO_MID, swap_legs(DOWN))),
    ('walk-6',  frame(TORSO_MID, swap_legs(PASS))),
    ('walk-7',  frame(TORSO_BACK, swap_legs(UP))),
    ('reach',   frame(TORSO_REACH, IDLE_LEGS)),
]


def validate():
    """Catch the classic sprite bugs: holes in the face, stray colours, floating feet."""
    for name, rows in FRAMES:
        for r in rows:
            for ch in r:
                assert ch == '.' or ch in PALETTE, (name, ch)
        # head rows: no transparent pixel between the first and last opaque pixel
        top = next(i for i, r in enumerate(rows) if r.strip('.'))
        for r in rows[top:top + 8]:
            inner = r.strip('.')
            assert '.' not in inner, (name, 'hole in head row', r)
        # every leg column run must end in a shoe pixel directly below or diagonal
        for y in range(FH - 1):
            for x in range(FW):
                if rows[y][x] in 'tT' and rows[y + 1][x] not in 'tTo':
                    below = [rows[y + 1][xx] for xx in (x - 1, x + 1) if 0 <= xx < FW]
                    assert any(b in 'tTo' for b in below), (name, 'leg ends in the air', x, y)
        assert 'o' in rows[FH - 1], (name, 'no foot on the ground')


WALK = [2, 3, 4, 5, 6, 7, 8, 9]


def render_sheet():
    w, h = len(FRAMES) * FW, FH
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    px = img.load()
    for i, (_, rows) in enumerate(FRAMES):
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch in PALETTE:
                    px[i * FW + x, y] = PALETTE[ch]
    return img


def build_atlas_json(img):
    buf = io.BytesIO()
    img.save(buf, format='PNG', optimize=True)
    data_uri = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')
    frames = []
    for i, (name, rows) in enumerate(FRAMES):
        frames.append({'name': name, 'x': i * FW, 'y': 0, 'w': FW, 'h': FH, 'map': rows})
    return {
        'meta': {'image': data_uri, 'size': {'w': img.width, 'h': img.height},
                 'frameW': FW, 'frameH': FH, 'fps': 9},
        'palette': {k: '#%02x%02x%02x' % v[:3] for k, v in PALETTE.items()},
        'anims': {'idle': [0], 'blink': [1], 'walk': WALK, 'reach': [10]},
        'frames': frames,
    }


def write_preview(img):
    # x10 preview for visual inspection — only when a shots dir already exists
    if not os.path.isdir(SHOTS):
        return
    w, h = img.width, img.height
    big = img.resize((w * 10, h * 10), Image.NEAREST)
    prev = Image.new('RGBA', (big.width + len(FRAMES) - 1, big.height), (24, 24, 34, 255))
    for i in range(len(FRAMES)):
        prev.paste(big.crop((i * FW * 10, 0, (i + 1) * FW * 10, big.height)), (i * (FW * 10 + 1), 0))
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
    colors = ', '.join("%s: '#%02x%02x%02x'" % ((k,) + v[:3]) for k, v in PALETTE.items())
    walk = ', '.join(map(str, WALK))
    entry = (
        '    /* ==== ATLAS-ENTRY:BEGIN — generated by tools/make_atlas.py ==== */\n'
        '    johannes: {\n'
        '      frames: JOHANNES.map(compile),\n'
        '      colors: { %s },\n'
        '      walkFrames: [%s],\n'
        '      idx: { idle: 0, blink: 1, reach: 10, walk: [%s] }\n'
        '    },\n'
        '    /* ==== ATLAS-ENTRY:END ==== */' % (colors, walk, walk))
    src, n1 = re.subn(r'  /\* ==== ATLAS:BEGIN.*?ATLAS:END ==== \*/', lambda m: block, src, flags=re.S)
    src, n2 = re.subn(r'    /\* ==== ATLAS-ENTRY:BEGIN.*?ATLAS-ENTRY:END ==== \*/', lambda m: entry, src, flags=re.S)
    assert n1 == 1 and n2 == 1, (n1, n2)
    open(path, 'w', encoding='utf-8').write(src)
    return n1, n2


if __name__ == '__main__':
    validate()
    sheet = render_sheet()
    atlas = build_atlas_json(sheet)
    with open(os.path.join(DOCS, 'atlas.json'), 'w', encoding='utf-8') as f:
        json.dump(atlas, f, indent=1)
    write_preview(sheet)
    n1, n2 = patch_sprites()
    print('atlas sheet %dx%d, %d frames (embedded in atlas.json)' % (sheet.width, sheet.height, len(FRAMES)))
    print('atlas.json written; sprites.js patched (blocks: %d/%d)' % (n1, n2))

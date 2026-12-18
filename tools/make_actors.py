#!/usr/bin/env python3
"""SPOR NPC actor generator (side view, 16x24, facing right — flipped for left).

Every NPC base (man, woman, elder = old woman, oldman, soldier, maid) shares one frame layout so the engine can
animate any of them the same way:

   0 idle   1 blink   2 breathe   3..10 walk (8, distance-synced)
  11 talkA (mouth open)   12 talkB (gesture)
  13 workA  14 workB  (arms down / up: sweeping, forking hay, mending nets)
  15 writeA 16 writeB (hand at desk height)   17 reach

Palette characters (colours are per NPC, from `look` in the chapter data):
  h hair, s skin, m skin shade (engine darkens s), e eye/mouth, c cloth, C cloth shade/near arm, d far leg
  (engine darkens C), a accent (cap/headscarf), b boots/tool, w glasses glint.

Outputs:
  - patches the ACTORS block in docs/sprites.js
  - shots/actors_preview.png  (all frames, x8, sample palettes)
  - shots/actors_anim.gif     (idle/walk/talk/work loops, for review)

Usage:  python3 tools/make_actors.py
"""
import os
import re
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
import make_atlas as J  # Johannes' torso/leg poses are reused  # noqa: E402

ROOT = J.ROOT
DOCS, SHOTS = J.DOCS, J.SHOTS
FW, FH = 16, 24
HEAD_ROWS = 10

HEADS = {
    'man': [
        '.....aaaaa......',
        '....aaaaaaa.....',
        '...aaaaaaaaaaa..',   # cap with a brim to the front
        '...hhhssssss....',
        '...hhhhssssss...',
        '...hhhmsssses...',
        '...hhhssssssss..',
        '...hhhsssssms...',
        '....hhssssss....',
        '.....ccccccc....',
    ],
    'woman': [
        '.....aaaaa......',
        '....aaaaaaa.....',
        '...aaaaaaaaa....',   # headscarf
        '...aaaahhsss....',
        '...aaasssssss...',
        '...aaassssses...',
        '...aaassssssss..',
        '...aaasssssms...',
        '....aassssss....',
        '.....ccccccc....',
    ],
    'elder': [
        '.....hhhhh......',
        '.hhhhhhhhhhh....',   # hair bun at the back
        '.hhhhhhhhhhhh...',
        '..hhhhhhhssss...',
        '...hhhhssssss...',
        '...hhhmssswew...',   # spectacles
        '...hhhssssssss..',
        '...hhhsssssms...',
        '....hhssssss....',
        '.....ccccccc....',
    ],
    'oldman': [
        '.....sssss......',
        '....sssssss.....',   # bald crown
        '...hhssssssss...',
        '...hhhsssssss...',
        '...hhhhssssss...',
        '...hhhmsssses...',
        '...hhhssssssss..',
        '...hhhhhsssms...',   # side-whiskers
        '....hhhhssss....',
        '.....ccccccc....',
    ],
    'soldier': [
        '....eeeeeee.....',
        '...eeeeeeeee....',   # black bicorne
        '..eeeeeeeeeee...',
        '...hhhssssss....',
        '...hhhhssssss...',
        '...hhhmsssses...',
        '...hhhssssssss..',
        '...hhhsssssms...',
        '....hhssssss....',
        '.....aaaaaaa....',   # high collar in the facing colour
    ],
}
HEADS['maid'] = HEADS['woman']
# ---- period bases (from the assets/spritesheets/npc prompt sheets) ----------
FACE = ['...hhhhssssss...', '...hhhmsssses...', '...hhhssssssss..', '...hhhsssssms...', '....hhssssss....']   # rows 4-8
HEADS.update({
    'officer': ['....eeeeeee.....', '...eeeeeeaee....', '..eeeeeeeeeee...',   # bicorne with a cockade
                '...hhhssssss....'] + FACE + ['.....aaaaaaa....'],
    'tropic': ['.....aaaaa......', '....aaaaaaa.....', '.aaaaaaaaaaaaaa.',      # wide-brimmed sun hat
               '...hhhssssss....'] + FACE + ['.....wwwwwww....'],
    'gentry': ['....eeeeee......', '..eeeeeeeeee....', '...eeeeeeeeeee..',      # tricorne, white stock
               '...hhhssssss....'] + FACE + ['.....wwwwwww....'],
    'lady': ['....wwwwww......', '...wwwwwwww.....', '..wwwwwwwwww....',          # bonnet and fichu
             '..wwwhhhssss....', '..wwwhhssssss...', '..wwwhmsssses...', '..wwwhssssssss..',
             '...wwhsssssms...', '....whssssss....', '.....wwwwwww....'],
    'printer': ['.....hhhhh......', '....hhhhhhhh....', '...hhhhhhhhhh...',      # bareheaded, shirtsleeves
                '...hhhhhhhsss...'] + FACE + ['.....ccccccc....'],
    'foged': ['.....eeeeee.....', '.....aaaaaa.....', '...eeeeeeeeee...',        # top hat with a band
              '...hhhssssss....'] + FACE + ['.....wwwwwww....'],
    'worker': ['.....bbbbbb.....', '....bbbbbbbb....', '...bbbbbbbbbbb..',       # flat cap, neckerchief
               '...hhhssssss....'] + FACE + ['.....aaaaaaa....'],
    'jurist': ['.....eeeeee.....', '.....eeeeee.....', '...eeeeeeeeee...',       # tall hat, white stock
               '...hhhssssss....'] + FACE + ['.....wwwwwww....'],
    'frue': ['.....hhhhh......', '.hhhhhhhhhhh....', '.hhhhhhhhhhhh...',         # hair in a bun, lace collar
             '..hhhhhhhssss...'] + FACE + ['.....wwwwwww....'],
})
   # a working woman: the headscarf, plus an apron below
EYE_ROW = 5

TORSO = {
    'mid': J.TORSO_MID, 'fwd': J.TORSO_FWD, 'back': J.TORSO_BACK, 'reach': J.TORSO_REACH,
    'breathe': J.with_tail(['....cccccccc....', '....cccCCcccc...', '....cccCCcccc...', '....cccCCccc....',
                            '....cccCCccc....', '....cccCCccc....', '....cccssccc....']),
    'talk': J.with_tail(['....cccccccc....', '....cccCCccc....', '....cccCCCCCss..', '....cccccccc....',
                         '....cccccccc....', '....cccccccc....', '....cccccccc....']),
    'workA': J.with_tail(['....cccccccc....', '....cccCCccc....', '....cccCCccc....', '....ccccCCcc....',
                          '....cccccCCc....', '....ccccccCss...', '....ccccccccbb..']),
    'workB': ['....ccccccssbb..', '....ccccccCC....', '....cccccCCc....', '....cccccccc....',
              '....cccccccc....', '....cccccccc....', '....cccccccc....'],
    'writeA': J.with_tail(['....cccccccc....', '....cccCCccc....', '....cccCCccc....', '....cccCCCCCss..',
                           '....cccccccc....', '....cccccccc....', '....cccccccc....']),
    'writeB': J.with_tail(['....cccccccc....', '....cccCCccc....', '....cccCCccc....', '....cccCCCCss...',
                           '....cccccccc....', '....cccccccc....', '....cccccccc....']),
}


def trousers(rows):
    """Johannes' leg poses with NPC colours: near leg C, far leg d, shoes b."""
    return [r.replace('t', 'C').replace('T', 'd').replace('o', 'b') for r in rows]


LEGS = {
    'idle': trousers(J.IDLE_LEGS), 'contact': trousers(J.CONTACT), 'down': trousers(J.DOWN),
    'pass': trousers(J.PASS), 'up': trousers(J.UP),
    'contactB': trousers(J.swap_legs(J.CONTACT)), 'downB': trousers(J.swap_legs(J.DOWN)),
    'passB': trousers(J.swap_legs(J.PASS)), 'upB': trousers(J.swap_legs(J.UP)),
}
SKIRT = {
    'idle': ['....cccccccc....', '....cccccccc....', '....ccccccccc...', '...cccccccccc...',
             '...cccccccccc...', '...cccccccccc...', '.....bb..bbb....'],
    'contact': ['....cccccccc....', '....ccccccccc...', '...cccccccccc...', '...ccccccccccc..',
                '..cccccccccccc..', '..cccccccccccc..', '..bb......bbb...'],
    'down': ['....cccccccc....', '....ccccccccc...', '...cccccccccc...', '...ccccccccccc..',
             '...ccccccccccc..', '...bb...bbb.....'],
    'pass': ['....cccccccc....', '....cccccccc....', '....ccccccccc...', '....ccccccccc...',
             '....ccccccccc...', '....ccccccccc...', '......bbbbb.....'],
    'up': ['....cccccccc....', '....cccccccc....', '...ccccccccc....', '..cccccccccc....',
           '..ccccccccccc...', '..cccccccccccc..', '...bb.....bbb...'],
}
SKIRT.update({'contactB': SKIRT['contact'], 'downB': SKIRT['down'], 'passB': SKIRT['pass'], 'upB': SKIRT['up']})
LOWER = {'man': LEGS, 'woman': SKIRT, 'elder': SKIRT, 'oldman': LEGS, 'soldier': LEGS, 'maid': SKIRT}
LOWER.update({'officer': LEGS, 'tropic': LEGS, 'gentry': LEGS, 'lady': SKIRT, 'printer': LEGS,
              'foged': LEGS, 'worker': LEGS, 'jurist': LEGS, 'frue': SKIRT})


def dress(base, rows):
    """Clothing laid over the shared body: the soldier's white crossbelt and
    buttons, the maid's white apron down the front."""
    rows = [list(r) for r in rows]
    top = HEAD_ROWS if ''.join(rows[0]).strip('.') else HEAD_ROWS + 1   # first torso row (a 6-row lower body shifts everything down one)
    if base == 'soldier':
        for i in range(7):   # a crossbelt from the near shoulder down to the hip
            y, x = top + i, 4 + i
            if rows[y][x] == 'c':
                rows[y][x] = 'w'
        for y in (top + 1, top + 3, top + 5):   # bright buttons down the front
            if rows[y][10] == 'c':
                rows[y][10] = 'w'
    def put(x, y, c, over='c'):
        if 0 <= y < FH and 0 <= x < FW and rows[y][x] in over:
            rows[y][x] = c
    if base == 'officer':
        for x in (5, 6, 7):
            put(x, top, 'a')                           # epaulette
        for y in range(top + 1, top + 6):
            put(10, y, 'w'); put(11, y, 'w')           # white waistcoat
    if base == 'tropic':
        for x in range(4, 12):
            put(x, top + 5, 'b', 'cC')                 # belt
    if base == 'gentry':
        for y in range(top + 1, top + 6):
            for x in (9, 10, 11):
                put(x, y, 'a')                         # coloured waistcoat
        for y in (top + 7, top + 8):
            put(4, y, 'c', '.Cd'); put(3, y, 'c', '.')  # coat skirt behind
    if base == 'printer':
        for y in range(top, top + 7):
            for x in range(FW):
                put(x, y, 'w', 'C')                    # shirtsleeves
    if base in ('foged', 'jurist'):
        for y in range(top + 7, top + 10):
            if base == 'foged':
                for x in range(4, 12):
                    put(x, y, 'c', '.Cd')   # long coat to the knee
            else:
                put(3, y, 'c', '.Cd'); put(4, y, 'c', '.Cd')         # tailcoat tails
    if base == 'frue':
        for y in range(top + 9, FH - 1):
            row = ''.join(rows[y])
            if 'c' in row:
                l, r = row.index('c'), row.rindex('c')
                put(l - 1, y, 'c', '.'); put(r + 1, y, 'c', '.')     # wide bell skirt
    if base == 'maid':
        for y in range(top + 3, FH - 1):   # the apron: from the waist to above the hem, on the front of the body
            for x in (8, 9, 10):
                if rows[y][x] == 'c':
                    rows[y][x] = 'w'
    return [''.join(r) for r in rows]

WALK = [('back', 'contact'), ('mid', 'down'), ('mid', 'pass'), ('fwd', 'up'),
        ('fwd', 'contactB'), ('mid', 'downB'), ('mid', 'passB'), ('back', 'upB')]


def head(base, blink=False, mouth=False):
    rows = list(HEADS[base])
    if blink:
        rows[EYE_ROW] = rows[EYE_ROW].replace('e', 'm')
    if mouth:   # open mouth: the shade pixel becomes dark
        rows[7] = rows[7].replace('m', 'e')
    return rows


def frame(base, torso, lower, blink=False, mouth=False):
    legs = LOWER[base][lower]
    body = head(base, blink, mouth) + list(TORSO[torso])
    rows = (['.' * FW] + body if len(legs) == 6 else body) + list(legs)
    assert len(rows) == FH, (base, torso, lower, len(rows))
    for r in rows:
        assert len(r) == FW, (base, r)
    return dress(base, rows)


def frames_for(base):
    out = [('idle', frame(base, 'mid', 'idle')),
           ('blink', frame(base, 'mid', 'idle', blink=True)),
           ('breathe', frame(base, 'breathe', 'idle'))]
    for i, (t, l) in enumerate(WALK):
        out.append(('walk-%d' % i, frame(base, t, l)))
    out += [('talkA', frame(base, 'mid', 'idle', mouth=True)),
            ('talkB', frame(base, 'talk', 'idle')),
            ('workA', frame(base, 'workA', 'idle')),
            ('workB', frame(base, 'workB', 'idle')),
            ('writeA', frame(base, 'writeA', 'idle')),
            ('writeB', frame(base, 'writeB', 'idle')),
            ('reach', frame(base, 'reach', 'idle'))]
    return out


IDX = "{ idle: 0, blink: 1, breathe: 2, walk: [3, 4, 5, 6, 7, 8, 9, 10], talk: [11, 12], work: [13, 14], write: [15, 16], reach: 17 }"
CHARS = set('hsmeCcdabw')


def validate(base, frames):
    for name, rows in frames:
        for r in rows:
            for ch in r:
                assert ch == '.' or ch in CHARS, (base, name, ch)
        top = next(i for i, r in enumerate(rows) if r.strip('.'))
        for r in rows[top:top + HEAD_ROWS]:
            assert '.' not in r.strip('.'), (base, name, 'hole in head', r)
        assert 'b' in rows[FH - 1], (base, name, 'no foot on the ground')
        for y in range(FH - 1):
            for x in range(FW):
                if rows[y][x] in 'Cd' and y >= HEAD_ROWS + 7 and rows[y + 1][x] not in 'Cdb':
                    near = [rows[y + 1][xx] for xx in (x - 1, x + 1) if 0 <= xx < FW]
                    assert any(n in 'Cdb' for n in near), (base, name, 'leg ends in the air', x, y)


SAMPLE = {
    'man': {'h': '#3a2c20', 's': '#e0b090', 'e': '#1a1410', 'c': '#4a5a44', 'C': '#36432f', 'a': '#5a4a3a', 'b': '#2a2018', 'w': '#d8d0c0'},
    'woman': {'h': '#6b3a20', 's': '#e8b088', 'e': '#1a1410', 'c': '#7a4a52', 'C': '#5c3640', 'a': '#d8c8a8', 'b': '#3a2c22', 'w': '#d8d0c0'},
    'oldman': {'h': '#c8c4bc', 's': '#dca88e', 'e': '#1a1410', 'c': '#3e4656', 'C': '#2e3440', 'a': '#5a4a3a', 'b': '#1e1a18', 'w': '#d8d0c0'},
    'soldier': {'h': '#8a8278', 's': '#e0b090', 'e': '#1a1410', 'c': '#2e3e6a', 'C': '#22305a', 'a': '#a8302a', 'b': '#1e1a18', 'w': '#e8e4dc'},
    'maid': {'h': '#6b3a20', 's': '#e8b088', 'e': '#1a1410', 'c': '#4a5a7a', 'C': '#3a4866', 'a': '#c8b890', 'b': '#3a2c22', 'w': '#e8e4dc'},
    'officer': {'h': '#8a8278', 's': '#e0b090', 'e': '#1a1410', 'c': '#a8302a', 'C': '#80241f', 'a': '#d8b040', 'b': '#1e1a18', 'w': '#ece8dc'},
    'tropic': {'h': '#5a4a3a', 's': '#d8a07a', 'e': '#1a1410', 'c': '#d8ccb0', 'C': '#b8ac90', 'a': '#a8865a', 'b': '#5a4430', 'w': '#f0ece0'},
    'gentry': {'h': '#6a5a48', 's': '#e0b090', 'e': '#1a1410', 'c': '#4a3a5a', 'C': '#382a46', 'a': '#a83a30', 'b': '#2a2018', 'w': '#ece8dc'},
    'lady': {'h': '#7a5a3a', 's': '#e8b898', 'e': '#1a1410', 'c': '#6a7a5a', 'C': '#526046', 'a': '#a84a4a', 'b': '#3a2c22', 'w': '#f0ece4'},
    'printer': {'h': '#3a2c20', 's': '#e0b090', 'e': '#1a1410', 'c': '#3e3a36', 'C': '#2e2a28', 'a': '#5a4a3a', 'b': '#1e1a18', 'w': '#ece8dc'},
    'foged': {'h': '#8a7a68', 's': '#dca88e', 'e': '#1a1410', 'c': '#2e3a4a', 'C': '#222c38', 'a': '#5a4a3a', 'b': '#1e1a18', 'w': '#ece8dc'},
    'worker': {'h': '#5a4430', 's': '#dca080', 'e': '#1a1410', 'c': '#4a5a44', 'C': '#36432f', 'a': '#a83a30', 'b': '#3a3028', 'w': '#e8e4dc'},
    'jurist': {'h': '#4a3a2a', 's': '#e0b090', 'e': '#1a1410', 'c': '#1e2430', 'C': '#161a24', 'a': '#5a4a3a', 'b': '#1e1a18', 'w': '#f0ece4'},
    'frue': {'h': '#5a3a24', 's': '#e8b898', 'e': '#1a1410', 'c': '#5a3a5a', 'C': '#462c46', 'a': '#a84a4a', 'b': '#3a2c22', 'w': '#f0ece4'},
    'elder': {'h': '#b8b0a8', 's': '#e0b098', 'e': '#1a1410', 'c': '#5a6a7a', 'C': '#44525e', 'a': '#8a3a30', 'b': '#2a2a30', 'w': '#e8f0f4'},
}


def darken(hexc, f=0.72):
    v = [int(hexc[i:i + 2], 16) for i in (1, 3, 5)]
    return tuple(int(c * f) for c in v)


def rgb(hexc):
    return tuple(int(hexc[i:i + 2], 16) for i in (1, 3, 5))


def render(rows, pal):
    img = Image.new('RGBA', (FW, FH), (0, 0, 0, 0))
    px = img.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch == '.':
                continue
            col = darken(pal['C']) if ch == 'd' else darken(pal['s'], 0.82) if ch == 'm' else rgb(pal[ch])
            px[x, y] = col + (255,)
    return img


def previews(all_frames):
    if not os.path.isdir(SHOTS):
        os.makedirs(SHOTS)
    S, pad = 8, 4
    n = max(len(f) for f in all_frames.values())
    sheet = Image.new('RGBA', (n * (FW * S + pad) + pad, len(all_frames) * (FH * S + pad) + pad), (34, 30, 46, 255))
    for row, (base, frames) in enumerate(all_frames.items()):
        for i, (_, rows) in enumerate(frames):
            im = render(rows, SAMPLE[base]).resize((FW * S, FH * S), Image.NEAREST)
            sheet.paste(im, (pad + i * (FW * S + pad), pad + row * (FH * S + pad)), im)
    sheet.save(os.path.join(SHOTS, 'actors_preview.png'))
    # animated review strip: each base plays idle-life, walk, talk, work side by side
    seq = [0, 0, 2, 2, 0, 1, 0, 2] + list(range(3, 11)) * 2 + [11, 12, 11, 12, 13, 14, 13, 14, 15, 16, 15, 16]
    S2 = 6
    gif = []
    for f in seq:
        canvas = Image.new('RGBA', (len(all_frames) * (FW * S2 + 12) + 12, FH * S2 + 12), (120, 150, 110, 255))
        for i, (base, frames) in enumerate(all_frames.items()):
            im = render(frames[f][1], SAMPLE[base]).resize((FW * S2, FH * S2), Image.NEAREST)
            canvas.paste(im, (12 + i * (FW * S2 + 12), 6), im)
        gif.append(canvas.convert('P', palette=Image.ADAPTIVE))
    gif[0].save(os.path.join(SHOTS, 'actors_anim.gif'), save_all=True, append_images=gif[1:], duration=140, loop=0)


def patch_sprites(all_frames):
    path = os.path.join(DOCS, 'sprites.js')
    src = open(path, encoding='utf-8').read()
    consts = []
    for base, frames in all_frames.items():
        body = ',\n'.join('    [ /* %d %s */\n%s\n    ]' % (i, name, ',\n'.join("      '%s'" % r for r in rows))
                          for i, (name, rows) in enumerate(frames))
        consts.append('  const ACTOR_%s = [\n%s\n  ];' % (base.upper(), body))
    block = ('  /* ==== ACTORS:BEGIN — generated by tools/make_actors.py; do not hand-edit ==== */\n'
             '  // NPC bases: 16x24 side view facing right. Shared frame layout, see ACTOR_IDX.\n'
             + '\n'.join(consts) + '\n'
             '  const ACTOR_IDX = %s;\n'
             '  /* ==== ACTORS:END ==== */' % IDX)
    src, n = re.subn(r'  /\* ==== ACTORS:BEGIN.*?ACTORS:END ==== \*/', lambda m: block, src, flags=re.S)
    assert n == 1, n
    open(path, 'w', encoding='utf-8').write(src)


if __name__ == '__main__':
    all_frames = {b: frames_for(b) for b in ('man', 'woman', 'elder', 'oldman', 'soldier', 'maid',
                                             'officer', 'tropic', 'gentry', 'lady', 'printer', 'foged', 'worker', 'jurist', 'frue')}
    for b, fr in all_frames.items():
        validate(b, fr)
    patch_sprites(all_frames)
    previews(all_frames)
    print('actors: %s, %d frames each; sprites.js patched; previews in shots/'
          % (', '.join(all_frames), len(all_frames['man'])))

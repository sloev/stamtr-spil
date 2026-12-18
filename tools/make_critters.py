#!/usr/bin/env python3
"""SPOR animal maps at the 16x24 people scale (about 13.7 px per metre).

Draws hen, cat, cow, sheep and horse from simple shapes on a grid and
prints the frame maps as JavaScript for CRIT in docs/rooms/critters.js (dog and
goose already fit the scale and are kept by hand). Every frame of an
animal has the same width; all face right (the engine flips them).

Usage:  python3 tools/make_critters.py   (paste or patch the output)
"""


class G:
    def __init__(s, w, h):
        s.w, s.h, s.g = w, h, [['.'] * w for _ in range(h)]

    def px(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.g[y][x] = c

    def rect(s, x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                s.px(xx, yy, c)

    def rows(s):
        return [''.join(r) for r in s.g]


def leg(g, x, top, bot, c, hoof, slant=0):
    """A 2 px leg from top to bot (inclusive), hoof on the last row; slant
    moves the lower half sideways for a stride."""
    for y in range(top, bot):
        dx = slant if y >= (top + bot) // 2 else 0
        g.rect(x + dx, y, 2, 1, c)
    g.rect(x + slant, bot, 2, 1, hoof)


# ---- cow: 30 x 19, a red Danish dairy cow -------------------------------
def cow(pose):
    g = G(30, 19)
    body_top = 4
    g.rect(2, body_top, 21, 9, 'w')                 # barrel
    g.rect(3, body_top - 1, 18, 1, 'w')             # back line
    g.rect(2, body_top + 7, 21, 2, 'W')             # belly shade
    g.rect(19, body_top, 4, 6, 'b')                 # shoulder, darker
    g.px(1, body_top, 'w'); g.rect(0, body_top + 1, 1, 8, 'W'); g.rect(0, body_top + 9, 1, 2, 'k')   # tail and tuft
    g.rect(14, body_top + 9, 4, 2, 'p'); g.px(14, body_top + 11, 'p'); g.px(17, body_top + 11, 'p')  # udder and teats
    st = {'idle': (0, 0), 'walk': (1, -1), 'graze': (0, 0), 'chew': (0, 0)}[pose]
    leg(g, 3, 13, 18, 'W', 'k', -st[0]); leg(g, 6, 13, 18, 'w', 'k', st[0])
    leg(g, 18, 13, 18, 'W', 'k', st[1]); leg(g, 21, 13, 18, 'w', 'k', -st[1])
    if pose == 'graze':                              # head down to the grass
        g.rect(22, body_top + 2, 3, 6, 'b')
        g.rect(23, 11, 5, 5, 'b'); g.rect(25, 16, 3, 2, 'p'); g.px(24, 12, 'k'); g.px(22, 10, 'h'); g.px(23, 10, 'h')
    else:
        g.rect(22, body_top - 1, 3, 6, 'b')          # neck
        g.rect(24, 1, 5, 6, 'b'); g.rect(26, 6, 4, 2, 'p'); g.px(26, 3, 'k')   # head, muzzle, eye
        g.px(24, 0, 'h'); g.px(23, 0, 'h'); g.px(28, 0, 'h'); g.px(29, 0, 'h')  # horns
        g.px(23, 2, 'b')                              # ear
        if pose == 'chew':
            g.rect(26, 7, 4, 1, 'b')
    return g.rows()


# ---- horse: 30 x 24, a brown farm horse ---------------------------------
def horse(pose):
    g = G(30, 24)
    top = 8
    g.rect(3, top, 20, 8, 'h'); g.rect(4, top - 1, 17, 1, 'h'); g.rect(3, top + 6, 20, 2, 'H')
    g.rect(1, top, 2, 2, 'm'); g.rect(0, top + 2, 2, 8, 'm')                 # tail
    st = 1 if pose == 'walk' else 0
    leg(g, 4, 16, 23, 'H', 'k', -st); leg(g, 7, 16, 23, 'h', 'k', st)
    leg(g, 18, 16, 23, 'H', 'k', st); leg(g, 21, 16, 23, 'h', 'k', -st)
    if pose == 'down':                               # grazing: neck down to the grass
        g.rect(21, top + 1, 4, 5, 'h'); g.rect(23, top + 5, 4, 5, 'h')
        g.rect(24, 18, 5, 4, 'h'); g.rect(27, 21, 2, 2, 'H'); g.px(25, 19, 'k')
        g.rect(21, top, 3, 1, 'm'); g.rect(22, top + 1, 2, 4, 'm')         # mane
    else:
        g.rect(20, 3, 4, 9, 'h'); g.rect(22, 1, 4, 4, 'h')                # neck rising
        g.rect(24, 1, 4, 3, 'h'); g.rect(25, 4, 5, 3, 'h'); g.rect(28, 6, 2, 1, 'H')   # head, long face, muzzle
        g.px(25, 2, 'k'); g.px(23, 0, 'h'); g.px(24, 0, 'h')               # eye, ears
        g.rect(20, 2, 2, 9, 'm'); g.px(22, 1, 'm')                          # mane
    return g.rows()


# ---- sheep: 18 x 11 ------------------------------------------------------
def sheep(pose):
    g = G(18, 11)
    g.rect(1, 2, 13, 6, 'w'); g.rect(2, 1, 11, 1, 'w'); g.rect(1, 7, 13, 1, 'W'); g.rect(0, 3, 1, 3, 'w')
    for x in range(2, 13, 3):
        g.px(x, 1, 'W')                              # fleece curls along the back
    st = 1 if pose == 'walk' else 0
    for x, s in ((3, -st), (5, st), (10, st), (12, -st)):
        g.px(x, 8, 'f'); g.px(x + s, 9, 'f'); g.px(x + s, 10, 'k')
    if pose == 'graze':
        g.rect(13, 4, 3, 3, 'f'); g.rect(14, 7, 3, 3, 'f'); g.px(15, 8, 'k'); g.rect(13, 3, 2, 1, 'w')
    else:
        g.rect(13, 1, 2, 3, 'w')                     # poll
        g.rect(14, 1, 3, 4, 'f'); g.px(17, 3, 'f'); g.px(15, 2, 'k'); g.px(13, 1, 'f')
    return g.rows()


# ---- hen: 8 x 7 ----------------------------------------------------------
HEN = {
    'idle': ['.....r..', '....wwky', 'w...wwr.', 'wW.wwww.', '.WWwwww.', '..WWWW..', '..y..y..'],
    'walk': ['.....r..', '....wwky', 'w...wwr.', 'wW.wwww.', '.WWwwww.', '..WWWW..', '.y....y.'],
    'peck': ['........', '........', 'w.......', 'wW.wwww.', '.WWwwwwr', '..WWWwwk', '..y..y.y'],
}

# ---- cat: 11 x 7 ---------------------------------------------------------
CAT = {
    'sit':   ['.......k.k.', '.......kkk.', '.......kek.', '.k.....KKk.', 'kk..KKKKkk.', '.kKKKKKKkk.', '..kk.k.kk..'],
    'flick': ['.......k.k.', '.k.....kkk.', 'kk.....kek.', 'k......KKk.', '...KKKKKkk.', '..KKKKKKkk.', '..kk.k.kk..'],
    'walk':  ['...........', '........k.k', '.k......kkk', 'k.......kek', '.kKKKKKKKk.', '..kkkkkkk..', '..k.k..k.k.'],
    'walk2': ['...........', '........k.k', '.k......kkk', 'k.......kek', '.kKKKKKKKk.', '..kkkkkkk..', '.k..k.k..k.'],
}


def js(name, frames):
    w = len(next(iter(frames.values()))[0])
    for k, rows in frames.items():
        assert all(len(r) == w for r in rows), (name, k)
        assert len(rows) == len(next(iter(frames.values()))), (name, k)
    body = ',\n'.join("        %s: [%s]" % (k, ', '.join("'%s'" % r for r in rows)) for k, rows in frames.items())
    return '      frames: {\n%s\n      }' % body


if __name__ == '__main__':
    out = {
        'hen': HEN, 'cat': CAT,
        'cow': {p: cow(p) for p in ('idle', 'walk', 'graze', 'chew')},
        'sheep': {p: sheep(p) for p in ('idle', 'walk', 'graze')},
        'horse': {p: horse(p) for p in ('idle', 'down')},
    }
    for k, f in out.items():
        print('// %s' % k)
        print(js(k, f))

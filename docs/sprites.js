/* SPOR pixel sprites — hand-drawn pixel maps. Every character is one pixel.
   Chars: '.'=transparent, h=hair, s=skin, e=eye, c=cloth, C=cloth dark, a=accent,
          b=boots/dark skirt, w=white/detail. Colors are resolved per-actor. */
(function () {
  'use strict';

  // Johannes: 12 wide x 20 tall, side view facing right.
  // frames: 0 idle, 1..4 walk, 5 reach, 6 sit? (unused), 7 carry-notepad
  const JOHANNES = [
    [ /* 0 idle */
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
      '.cccccccco..',
      '.cccccccco..',
      '.cccccccc...',
      '..cccccc....',
      '..bb..bb....',
      '..bb..bb....',
      '..bb..bb....',
      '..bb..bb....',
      '..bb..bb....',
      '..oo..oo....'
    ],
    [ /* 1 walk A — left leg forward, right back, arm forward */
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
      '.ccccccccc..',
      '.ccccocccc..',
      '.cccc.ccc...',
      '..cc..cc....',
      '..bb...bb...',
      '.bb.....bb..',
      '.bb......bb.',
      '.bb.......b.',
      '.oo........o',
      '..o......o..'
    ],
    [ /* 2 walk B — passing pose, slight bob */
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
      '.cccccccco..',
      '.cccccccco..',
      '.ccccccc....',
      '..ccccc.....',
      '...bbbb.....',
      '...bb.b.....',
      '...bb.bb....',
      '...bb.b.....',
      '...oo.o.....',
      '............'
    ],
    [ /* 3 walk C — right leg forward, arm back */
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
      '..ccccccccc.',
      '..occccccc..',
      '...cccccc...',
      '...cc..cc...',
      '...bb..bb...',
      '..bb....bb..',
      '.bb......bb.',
      '.bb.......bb',
      '.o.........o',
      'o...........'
    ],
    [ /* 4 walk D — passing, bob */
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
      '.cccccccco..',
      '.cccccccco..',
      '.ccccccc....',
      '..ccccc.....',
      '...bbbb.....',
      '...bb.b.....',
      '...bb.bb....',
      '...bb.b.....',
      '...oo.o.....',
      '............'
    ],
    [ /* 5 reach — arm extended right */
      '....hhhh....',
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..hhssssss..',
      '..hhsse.s...',
      '..hhsssssss.',
      '...hssssss..',
      '...aaaaaa...',
      '..cccccccc..',
      '.ccccccccccs',
      '.ccccccccsss',
      '.cccccccc...',
      '.ccccccc....',
      '..ccccc.....',
      '..bb..bb....',
      '..bb..bb....',
      '..bb..bb....',
      '..bb..bb....',
      '..oo..oo....',
      '............'
    ],
    [ /* 6 idle blink */
      '....hhhh....',
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..hhssssss..',
      '..hhssss.s..',
      '..hhsssssss.',
      '...hssssss..',
      '...aaaaaa...',
      '..cccccccc..',
      '.cccccccccc.',
      '.cccccccco..',
      '.cccccccco..',
      '.cccccccc...',
      '..cccccc....',
      '..bb..bb....',
      '..bb..bb....',
      '..bb..bb....',
      '..bb..bb....',
      '..bb..bb....',
      '..oo..oo....'
    ]
  ];

  // NPC bases: 12 x 20, front view. Frame 0 = idle, 1 = talk gesture.
  // 'woman' — long dress, shawl; 'man' — cap, jacket, trousers.
  const WOMAN = [
    [ /* 0 idle */
      '...aaaaaa...',
      '..aaaaaaaa..',
      '..ahhhhhha..',
      '..ahsssssh..',
      '..asse.se...',
      '..assssss...',
      '...ssssss...',
      '...ss.ss....',
      '..cccccccc..',
      '.cccccccccc.',
      '.cccccccccc.',
      '.ccwaawacc..',
      '.ccwaawacc..',
      '.cccccccc...',
      '.ccccccccc..',
      '.cccccccccc.',
      '.cccccccccc.',
      '.cccccccccc.',
      '.cccccccccc.',
      '.bbbbbbbbbb.'
    ],
    [ /* 1 talk — hand raised */
      '...aaaaaa...',
      '..aaaaaaaa..',
      '..ahhhhhha..',
      '..ahsssssh..',
      '..asse.se...',
      '..assssss...',
      '...ssssss...',
      '...ss.ss....',
      '..ccccccccs.',
      '.cccccccccss',
      '.cccccccccc.',
      '.ccwaawacc..',
      '.ccwaawacc..',
      '.cccccccc...',
      '.ccccccccc..',
      '.cccccccccc.',
      '.cccccccccc.',
      '.cccccccccc.',
      '.cccccccccc.',
      '.bbbbbbbbbb.'
    ]
  ];

  const MAN = [
    [ /* 0 idle */
      '...aaaaaa...',
      '..aaaaaaaa..',
      '...hhhhhh...',
      '...hssssss..',
      '...sse.se...',
      '...ssssss...',
      '....ssss....',
      '...cccccc...',
      '..cccccccc..',
      '.cccccccccc.',
      '.cccccccccc.',
      '.cccwcccccc.',
      '.cccwcccccc.',
      '..cccccccc..',
      '..ccc..ccc..',
      '..ccc..ccc..',
      '..CCC..CCC..',
      '..CCC..CCC..',
      '..CCC..CCC..',
      '..bbb..bbb..'
    ],
    [ /* 1 talk */
      '...aaaaaa...',
      '..aaaaaaaa..',
      '...hhhhhh...',
      '...hssssss..',
      '...sse.se...',
      '...ssssss...',
      '....ssss....',
      '...ccccccs..',
      '..cccccccss.',
      '.cccccccccc.',
      '.cccccccccc.',
      '.cccwcccccc.',
      '.cccwcccccc.',
      '..cccccccc..',
      '..ccc..ccc..',
      '..ccc..ccc..',
      '..CCC..CCC..',
      '..CCC..CCC..',
      '..CCC..CCC..',
      '..bbb..bbb..'
    ]
  ];

  const WMAN = [ /* glasses, cardigan — archivist */
    [
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..hhsssssh..',
      '..hseeseeh..',
      '..hsseesse..',
      '..ssssssss..',
      '...ssssss...',
      '...ccccc....',
      '..cccccccc..',
      '.cccccccccc.',
      '.cccccccccc.',
      '.ccccaaaccc.',
      '.ccccaaaccc.',
      '..cccccccc..',
      '..cccccccc..',
      '..cccccccc..',
      '..cccccccc..',
      '..cccccccc..',
      '..cccccccc..',
      '..bbbbbbbb..'
    ],
    [
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..hhsssssh..',
      '..hseeseeh..',
      '..hsseesse..',
      '..ssssssss..',
      '...ssssss...',
      '...ccccc.s..',
      '..ccccccccss',
      '.cccccccccc.',
      '.cccccccccc.',
      '.ccccaaaccc.',
      '.ccccaaaccc.',
      '..cccccccc..',
      '..cccccccc..',
      '..cccccccc..',
      '..cccccccc..',
      '..cccccccc..',
      '..cccccccc..',
      '..bbbbbbbb..'
    ]
  ];

  function compile(rows) {
    const w = rows[0].length, h = rows.length;
    const px = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x];
        if (ch && ch !== '.') px.push([x, y, ch]);
      }
    }
    return { w, h, px, rows };
  }

  window.SPOR_SPRITES = {
    johannes: {
      frames: JOHANNES.map(compile),
      colors: {
        h: '#2e2018', s: '#e8b088', e: '#1a1410',
        c: '#3d5166', C: '#2c3c4c', a: '#a85040', b: '#5a4030', o: '#14141c',
        w: '#c8b890'
      },
      walkFrames: [1, 2, 3, 4]
    },
    bases: {
      woman: { frames: WOMAN.map(compile) },
      man: { frames: MAN.map(compile) },
      elder: { frames: WMAN.map(compile) }
    },
    compile
  };
})();

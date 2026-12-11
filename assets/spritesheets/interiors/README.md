# SPOR period interior pieces — sheet 12, and the workshop sheet

`period_6x3_import.png` is sheet 12 in `docs/SPRITESHEET_PROMPTS.md`.
`workshop_6x3_import.png` is the follow-up for chapters 16–24 built from
`docs/SPRITESHEET_PROMPTS_16_24.md`: the printing workshop (ch16), the
office/parish furniture (ch19–21, ch23–24) and the farmhouse interior
(ch17–18). Walls, floors and windows in the rooms stay code art; these
sheets are the furniture that replaces the 1932 office stove and calendar.

- Grid: 6 columns × 3 rows, row-major.
- Logical cell: **96 × 96 game pixels** (doubled December 2026; was 48 × 48).
- PNG: 2304 × 1152; each logical pixel is a 4 × 4 block.
- Background: flat magenta (`#FF00FF`).

**December 2026 pass:** both sheets re-exported at double cell resolution.
The workshop sheet now carries all 18 pieces: the missing chest is drawn
(wood with iron straps and brass hasp, in-sheet palette) in cell 16 and the
wash tub moved to cell 17 where the prompt puts it. Import with
`--cell 96x96 --grid 6x3`.

`period_6x3_import.png`:

Row 1, manor parlour 1792 and the war commission: tile stove, longcase clock,
baize table, candlestick, candlestick flickered, oval portrait.
Row 2, fortress drawing office: drafting table, map chest, inkwell and
dividers, map rack, armchair, ledger shelf.
Row 3, tropical offices: ceiling fan, fan turned, louvred window, card
cabinet, blank lot map, typewriter desk.

`workshop_6x3_import.png`:

Row 1, printing workshop: hand printing press, composing stone with type
cases, drying rack, paper cabinet, framed print (small), framed print (large).
Row 2, office and parish rooms: bureau, ledger on reading stand, wall map,
bookshelf, candlestick on stand, wooden chair.
Row 3, farmhouse interior: box bed with curtain, hearth with kettle, spinning
wheel, chest (drawn December 2026), wash tub, rocking chair.

## Status

**Draft / visual QA required.** Not integrated. The portrait is a wig and a
blank-enough face at this size; do not treat it as a likeness. Fans hang in
the top of their cells, floor pieces sit on the bottom row. The hearth fire
is brighter than the sheet palette intends; dim it before integration if it
competes with dialogue text.

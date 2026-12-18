/* SPOR rooms — procedural pixel-art painters. Everything is drawn as 1x1
   logical pixels on the low-res world canvas, so the output is genuine pixel
   art. This module wires the parts together and exposes them to the engine
   (default export, also window.SPOR_ROOMS for tools). */

import { B } from './buildings.js';
import { CRIT, critter, critterSize } from './critters.js';
import { CUT, cutaway } from './cutaways.js';
import { FX, paintTitle } from './fx.js';
import { grown, house, houseDoor, houseWindow, paintWall, plinth, roofRow } from './housekit.js';
import { INTERIORS } from './interiors.js';
import { footShadows, lampPass, lightOf, litFigure, separateFigure, skyOf } from './light.js';
import { LOOKS } from './looks.js';
import { ROOMS } from './outdoor.js';
import { PROPS } from './props.js';

for (const k of Object.keys(INTERIORS)) ROOMS[k] = CUT[k] ? cutaway(k, INTERIORS[k]) : INTERIORS[k];

const API = { painters: ROOMS, props: PROPS, title: paintTitle, fx: FX, critter: critter, critters: CRIT, house: house, grown: grown, buildings: B, footShadows: footShadows, critterSize: critterSize, litFigure: litFigure, lightOf: lightOf, skyOf: skyOf, looks: LOOKS, lampPass: lampPass, separateFigure: separateFigure, kit: { wall: paintWall, window: houseWindow, door: houseDoor, roofRow: roofRow, plinth: plinth } };

window.SPOR_ROOMS = API;   // for tools that drive the painters directly
export default API;

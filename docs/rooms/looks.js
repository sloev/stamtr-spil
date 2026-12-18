import { churchFar, treeRow } from './buildings.js';
import { lampPost } from './housekit.js';
import { flicker } from './interiors.js';
import { X, band, inView } from './pixels.js';
import { hear } from './sounds.js';

/* ---------- chapter looks: per-chapter scene identity ----------
   The shared painters (farm, street, coast...) keep their structure but
   consult LOOKS[V.chapterId] for sky/ground/hill colours and a landmark
   pass, so St. Croix reads tropical, Kimberley reads like diggings and
   Copenhagen 1807 reads like a bombarded night city. Entries without a
   chapter keep the painter's own default (Nybøl, Egernsund, Snogbæk...). */

export const LOOKS = {
  ch08: { // Vosnæsgaard 1792: manor fields behind a stone gate avenue
    day: true, sky: ['#5e86b0', '#7c9ec0', '#a0bcd0', '#c8d8de', '#e8e8dc'], cloud: '#f6f6f0', ground: ['#8a7a4e', '#7a6c42', '#5e5232'], path: '#a89870',
    hillC: '#5e6a48', marks: ['manorFar', 'stoneGate'],
    stueB: 'vosnaesStue', barnB: 'vosnaesBarn' },
  ch03: { // 1932: the three dates fall in spring and summer — no snow
    weather: 'none' },
  ch10: { // St. Croix 1918: hard Caribbean midday over the cane fields
    day: true, noHouse: true,
    sky: ['#2a8ab8', '#55a8c8', '#8ac4dc', '#c4e0e8', '#e8f0ec'],
    sea: true, seaC: '#1e7a98', seaHi: '#9adce0', foam: '#eaf8f4',
    ground: ['#c2a262', '#b2924e', '#8f7040'], path: '#d8c488',
    hillC: '#3e7a52', cloud: '#f8faf8', marks: ['palms', 'sugarMill', 'fieldWall'],
    office: { walls: { wall: '#d8ceba', wallD: '#c8bca4', beam: '#5e4632', panel: '#4e6a52', panelD: '#3e5a44', floor: '#8a6a48', floorD: '#7a5c40', base: '#3a3028', stripe: 12 },
      winKind: 'louvred', door: '#3e5a50', board: true, fan: true, palmPot: true, deskTop: '#5e4632', sheet: '#e8e2d0' } },
  ch11: { // Eldorado 1923: red earth, yerba rows and an araucaria
    day: true, noHouses: true,
    sky: ['#4a7aa8', '#6e9abc', '#98bcd0', '#c4d8dc', '#e2e6d4'],
    ground: ['#a06a3e', '#8e5c36', '#6e4428'], path: '#b88a5a',
    hillC: '#4e6a42', cloud: '#f4f0e2', marks: ['yerbaRows', 'araucaria', 'missionFar'],
    office: { walls: { wall: '#c8b090', wallD: '#b8a07e', beam: '#54402c', panel: '#6e5438', panelD: '#5e442c', floor: '#8a6a48', floorD: '#7a5c40', base: '#3a3028', stripe: 14 },
      winKind: 'louvred', door: '#5e442c', board: true, bales: true } },
  ch12: { // Kimberley 1934: red dust, iron shacks, a headframe on the rim
    day: true, noHouses: true, noSnow: true, noStars: true,
    sky: ['#8a6a4a', '#a8865e', '#c2a478', '#d8c098', '#e8d6b4'],
    ground: ['#b8845a', '#a4724a', '#825a38'], path: '#c89868',
    hillC: '#6e5a44', cloud: '#d8c8b0', marks: ['headframe', 'shackRow', 'mullock'] },
  ch13: { // Copenhagen 1807: the night after the bombardment
    night: true, sky: ['#0e1424', '#1c2238', '#2e3450', '#4a4a64', '#6a5a6a'],
    noSnow: true, ground: ['#4a4452', '#3e3a48', '#2e2c38'], path: '#5a5260',
    hillC: '#262c44', cloud: '#3a3a52', marks: ['burntGables', 'rampartCannon', 'smokeNight'],
    office: { walls: { wall: '#3e4a44', wallD: '#34403a', beam: '#1e2620', panel: '#2a3430', panelD: '#202824', floor: '#3e3428', floorD: '#342c22', base: '#241e18', stripe: 18 },
      winKind: 'night', door: '#2a2622', board: true, baize: true, deskTop: '#4e3a28' } },
  ch15: { // Fredrikstad 1740-1829: fortress town above the river
    sky: ['#5a7a9a', '#7a98b4', '#a0b8cc', '#c8d8e0', '#e4e4da'],
    sea: true, seaC: '#3e6a86', seaHi: '#a8cede', foam: '#e8f0f0',
    ground: ['#8a8a76', '#7a7a68', '#5e5e50'], path: '#a8a088',
    hillC: '#4e6a52', cloud: '#f2f4f2', marks: ['bastion', 'fortressTower', 'galeas'],
    noHouse: true,
    office: { walls: { wall: '#8a94a0', wallD: '#7a8490', beam: '#2e343e', panel: '#4e5662', panelD: '#3e4650', floor: '#5e5a4c', floorD: '#524e42', base: '#34302a', stripe: 16 },
      winKind: 'grey', door: '#3e4450', board: true, mapRack: true, mapSheet: true } },
  ch16: { // Copenhagen 1886: gas lamps, brick gables, the print shop
    night: true, noSnow: true, noLamps: true, weather: 'snow',
    sky: ['#1a2036', '#28304c', '#3e4460', '#5a5876', '#8a6a76'],
    ground: ['#5a5462', '#4c4856', '#383440'], path: '#6a6472',
    hillC: '#2a3048', cloud: '#3e4258', marks: ['brickGables', 'printshop', 'gasLamps', 'nightWindows'],
    office: { walls: { wall: '#6e5a44', wallD: '#5e4c38', beam: '#2e241a', panel: '#4a3a2a', panelD: '#3a2e20', floor: '#5e4632', floorD: '#523c2a', base: '#2e261e', stripe: 0 },
      winKind: 'night', door: '#3a2e20', board: true, typeRack: true, deskTop: '#4e3a28' } },
  ch17: { // Fuglslev 1755-1922: yellow-brick farm by the Djursland coast
    day: true,
    sky: ['#6a8aac', '#8aa2ba', '#aac2d0', '#cee0e2', '#eceded'],
    sea: true, seaC: '#3a6a8a', seaHi: '#a8cede',
    ground: ['#9a9a54', '#8a8c48', '#6c7038'], path: '#c2b28a',
    hillC: '#5e7a52', cloud: '#f6f8f6', marks: ['thatchBarn', 'hawthorn', 'churchFar'],
    stueB: 'fuglslevHouse', barnB: 'fuglslevSmithy' },
  ch18: { // Hoven-Silkeborg 1834-1931: heath, the mill and the paper town
    day: true,
    sky: ['#5a809a', '#7a9ab2', '#a2c0ce', '#cadade', '#e6e6dc'],
    ground: ['#8a7a5a', '#7a6c50', '#5c5238'], path: '#a8986e',
    hillC: '#6e6a4e', cloud: '#f0f2f0', marks: ['heathMounds', 'peatStack', 'waterMill', 'factoryHall'],
    stueB: 'hovenStue', barnB: 'vosnaesBarn' },
  ch20: { // Helsingør 1778-1843: Kronborg above the sound
    weather: 'snow', noWorks: true, noLamps: true,
    homeB: 'helsingorStue', officeB: 'helsingorPakhus',
    sky: ['#4a6a92', '#6a8aac', '#92b0c4', '#bcd0da', '#e0e6e2'],
    sea: true, seaC: '#2e6284', seaHi: '#9cc8dc',
    ground: ['#8a846c', '#7c7662', '#605c4c'], path: '#a89e7e',
    hillC: '#4c6a56', cloud: '#f4f6f4', marks: ['fortressTowerFar', 'bastion', 'galeas'], town: { c: '#8a8e8c' } },
  ch22: { // Fredrikstad 1801: census day 1 February in the garrison street
    weather: 'snow', noWorks: true, noLamps: true,
    homeB: 'fredrikstadGaar', officeB: 'fredrikstadExer',
    sky: ['#6a8aaa', '#8aa4bc', '#aebfd0', '#d2dde2', '#e8e8e0'],
    sea: true, seaC: '#3e6a86', seaHi: '#b0d2e0',
    ground: ['#90907c', '#82826e', '#666656'], path: '#b0a88e',
    hillC: '#526e58', cloud: '#f4f6f4', marks: ['bastion', 'fortressTowerFar'], town: { c: '#8e9088' } },
  ch23: { // Herlufmagle 1755-1843: the manor park and its avenues
    day: true,
    sky: ['#5e88ac', '#80a2bc', '#a6c2d0', '#cce0e0', '#eceeec'],
    ground: ['#7a8a48', '#6e7e42', '#566432'], path: '#b2a274',
    hillC: '#587a4e', cloud: '#f6f8f6', marks: ['manorFar', 'avenue', 'grainField'],
    stueB: 'herlufmagleStue', barnB: 'herlufmagleLaenge' },
  ch25: { // Bangkok 1900-1931: tropical street under power lines, the Chao Phraya at the end
    day: true, noSnow: true, noStars: true, noHouses: true, noWorks: true,
    sea: true, seaC: '#3e7282', seaHi: '#7ab0b8', foam: '#e8f0ec',
    sky: ['#4a8ab0', '#6ea2c0', '#96bcd2', '#c2d8e0', '#e6e8da'],
    ground: ['#8a7a5e', '#7a6a50', '#5e523e'], path: '#a8987a',
    hillC: '#4e6a52', cloud: '#f4f6ee',
    marks: ['palms', 'powerLines', 'tramway', 'riverBarge'],
    office: { walls: { wall: '#c2c2ac', wallD: '#b2b29c', beam: '#4e4632', panel: '#4a5a50', panelD: '#3c4c42', floor: '#8a7a56', floorD: '#7a6c48', base: '#3a3028', stripe: 12 },
      winKind: 'louvred', door: '#4a5a50', board: true, fan: true, palmPot: true, deskTop: '#4e4632', sheet: '#f2ecd8' } },
  ch26: { // Møn 1657: spring over the sound, the chalk cliff and a galeas at anchor
    day: true, noSnow: true, noStars: true, noHouses: true, noWorks: true,
    sea: true, seaC: '#3e6a8a', seaHi: '#a8cede', foam: '#e8f0f0',
    sky: ['#5e86a8', '#7a9abc', '#9cb4cc', '#c6d4da', '#e2e6dc'],
    ground: ['#8a8272', '#7a7264', '#5e584c'], path: '#a89e8c',
    hillC: '#4e6a52', cloud: '#f4f6f0', marks: ['brickGables', 'chalkCliff', 'galeas', 'hawthorn'] },
  ch27: { // Tyrstinggaard 1875: an East Jutland tenant farm in late autumn
    day: true, noSnow: true,
    sky: ['#7e7e88', '#92868c', '#a89896', '#c2ae9c', '#d8c4b0'],
    ground: ['#8a6a4a', '#7a5c40', '#5e4630'], path: '#a88a68',
    hillC: '#5e6a4a', cloud: '#e4d8c8', marks: ['thatchBarn', 'hawthorn'],
    stueB: 'tyrstingStue', barnB: 'tyrstingBarn' },
  ch29: { // Magleby 1665-1719: thatch cottages along the village street, the church by the fields
    day: true, noSnow: true, noStars: true, noHouses: true, noWorks: true,
    sky: ['#6e8ea8', '#8aa2b8', '#a8bcd0', '#c8d6dc', '#e2e6dc'],
    ground: ['#7e8a5e', '#6e7a50', '#565e3c'], path: '#a89870',
    hillC: '#4e6a4a', cloud: '#f0f2ea', marks: ['thatchRow', 'churchFar', 'fieldWall'] },
  ch30: { // Nybøl 5 November 1940: a grey census morning, bare elms and the hen run
    day: true, noSnow: true, tuftC: '#5e5638', tuftC2: '#6e6a44',
    sky: ['#6e6e7a', '#7e7e8a', '#92929c', '#a8a8b0', '#c2c2c4'],
    ground: ['#6e5a44', '#5e4c3a', '#463828'], path: '#8a7c68',
    hillC: '#5e5a4e', cloud: '#d8d8da', marks: ['henhouse', 'bareTrees', 'thatchBarn'] },
  ch31: { // Herlufmagle januar 1893: Viborggaard under frost, bare elms and the manor park
    day: true, noSnow: true,
    sky: ['#5e6a7a', '#7a8698', '#9aa6b8', '#c2ccd8', '#e2e6ea'],
    ground: ['#6e6a5e', '#5e5c50', '#4a483e'], path: '#8a8272',
    hillC: '#4a524a', cloud: '#d8d8d8', marks: ['manorFar', 'avenue', 'bareTrees'],
    stueB: 'herlufmagleStue', barnB: 'herlufmagleLaenge' },
  ch32: { // Fuglslev sommer 1803: ripening grain, the yellow-brick farm and its smoking smithy
    day: true,
    sky: ['#5e86a8', '#80a2bc', '#a6c2d0', '#cee0e2', '#eceded'],
    ground: ['#8a8a48', '#7a7e42', '#5e6434'], path: '#c2b28a',
    hillC: '#5e7a52', cloud: '#f6f8f6', marks: ['thatchBarn', 'hawthorn', 'churchFar', 'grainField'],
    stueB: 'fuglslevHouse', barnB: 'fuglslevSmithy' },
  ch33: { // Tønsberg efterår 1790: a Norwegian harbour town under a still, grey sky
    day: true, noSnow: true,
    sky: ['#4e6a7e', '#6e8696', '#8ea2ae', '#b2c2c8', '#d8dede'],
    sea: true, seaC: '#3a5a70', seaHi: '#9ab4bc', foam: '#e2e8e6',
    ground: ['#6e6a60', '#5e5c52', '#4a4a42'], path: '#8a8272',
    hillC: '#4a5248', cloud: '#e2e4e4', marks: ['galeas', 'bareTrees', 'hawthorn'],
    coastB: 'tonsbergTrek', coastX: 196, town: { c: '#7a7c7a' } }
};
// Far manor wing for the manor chapters (Vosnæsgaard, Herlufmagle).
function manorFar(ctx, V) {
  if (!inView(V, -80, 240)) return;
  const x = X(V, 90), y = V.horizon - 26, w = 150;
  band(ctx, x, y, w, 22, '#e4dcc4');
  band(ctx, x, y, w, 3, '#f2ecda'); band(ctx, x, y + 19, w, 3, '#c8bca0');
  for (let i = 0; i < 7; i++) band(ctx, x + 10 + i * 20, y + 6, 5, 9, '#8a8474');
  band(ctx, x - 3, y - 6, w + 6, 6, '#a8503e'); band(ctx, x - 3, y - 6, w + 6, 2, '#c4604e');
  band(ctx, x - 3, y - 1, w + 6, 1, '#6e3a2c');
}
function stoneGate(ctx, V) {
  const x = X(V, 605);
  if (x > V.w + 10 || x < -10) return;
  const y = V.wl - 10;
  band(ctx, x, y - 12, 5, 12, '#9a9488'); band(ctx, x, y - 12, 5, 2, '#b2aca0');
  band(ctx, x + 22, y - 12, 5, 12, '#9a9488'); band(ctx, x + 22, y - 12, 5, 2, '#b2aca0');
  band(ctx, x, y - 13, 5, 2, '#8a8478'); band(ctx, x + 22, y - 13, 5, 2, '#8a8478');
  for (let i = 0; i < 4; i++) band(ctx, x + 5, y - 11 + i * 2, 17, 1, '#8a7a5a');
}
// palms with curved trunks and ragged fronds
function palm(ctx, V, wx, h, lean, seed) {
  const x = X(V, wx); if (x < -30 || x > V.w + 30) return;
  const yb = V.wl - 2;
  for (let i = 0; i < h; i++) {
    const t = i / h, xx = Math.round(x + lean * t * t);
    band(ctx, xx, yb - 1 - i, 2, 1, '#7a6248');
    if (i % 5 === 2) band(ctx, xx - 1, yb - 1 - i, 1, 1, '#5e4a34');
  }
  const tx = Math.round(x + lean), ty = yb - h;
  for (let a = 0; a < 6; a++) {
    const dx = a < 3 ? -1 : 1, len = 7 + (a % 3) * 2;
    for (let i = 0; i < len; i++) {
      const fx = tx + dx * i * 2, fy = ty + Math.round((i * i) / len) - (i > len - 3 ? 1 : 0);
      band(ctx, fx, fy - 1, 2, 1, a % 2 ? '#3e6a3e' : '#4e7a46');
      if (i === len - 2) band(ctx, fx + dx, fy, 2, 1, '#3e5e38');
    }
  }
  band(ctx, tx - 2, ty + 1, 4, 2, '#6a5a3a');  // coconut cluster
  band(ctx, tx - 1, ty + 2, 1, 1, '#8a744e');
}
function palms(ctx, V) {
  palm(ctx, V, 150, 30, 6, 1); palm(ctx, V, 200, 24, -5, 2);
  palm(ctx, V, 520, 32, 7, 3); palm(ctx, V, 555, 22, -6, 4);
  palm(ctx, V, V.ww - 40, 26, 5, 5);
}
// the ruined windmill tower of the sugar estate
function sugarMill(ctx, V) {
  const x = X(V, 640); if (x < -60 || x > V.w + 60) return;
  const yb = V.horizon + 2;
  for (let i = 0; i < 34; i++) {
    const w = 30 - Math.round(i * 0.28);
    band(ctx, x - w / 2, yb - i, w, 1, i > 24 ? '#b0a488' : '#9a8e72');
    band(ctx, x - w / 2, yb - i, 1, 1, '#7a7060'); band(ctx, x + w / 2 - 1, yb - i, 1, 1, '#7a7060');
  }
  // broken rim
  for (let k = -12; k <= 12; k += 3) band(ctx, x + k, yb - 34 - (Math.abs(k) % 5), 2, 2, '#8a8068');
  band(ctx, x - 4, yb - 22, 8, 8, '#2a2418');  // dark opening
}
function fieldWall(ctx, V) {
  const y = V.wl - 6, x0 = X(V, 300), x1 = X(V, 690);
  if (x1 < 0 || x0 > V.w) return;
  for (let x = Math.max(0, x0); x < Math.min(V.w, x1); x += 1) {
    band(ctx, x, y, 1, 6, (x % 9 < 5) ? '#a8a094' : '#948c80');
    if (x % 12 === 0) band(ctx, x, y - 1, 4, 1, '#b4ac9e');
  }
  for (let wx = Math.max(x0, 0) + 2; wx < Math.min(V.w, x1) - 2; wx += 7)
    if (V.noise(wx * 1.3) > 0.72) band(ctx, wx, y - 3, 1, 3, '#4e7a42');  // cane tufts
}
function yerbaRows(ctx, V) {
  for (let r = 0; r < 3; r++) {
    const y0 = V.horizon + 4 + r * 9;
    for (let wx = 40 + r * 12; wx < V.ww - 20; wx += 11) {
      const x = Math.round(wx - V.cam * (0.75 + r * 0.08));
      if (x < -4 || x > V.w + 4) continue;
      const h = 4 + (V.noise(wx * 2.1 + r) > 0.5 ? 1 : 0);
      band(ctx, x, y0 - h, 6, h, r % 2 ? '#3e6a3e' : '#4a7a46');
      band(ctx, x + 1, y0 - h - 1, 3, 1, '#5e8a54');
    }
  }
}
function araucaria(ctx, V) {
  const x = X(V, 430); if (x < -20 || x > V.w + 20) return;
  const yb = V.horizon + 4;
  band(ctx, x, yb - 26, 2, 26, '#6a5a3e');
  for (let i = 0; i < 6; i++) {
    const w = 12 + i * 3, y = yb - 24 + i * 4;
    band(ctx, x + 1 - w / 2, y, w, 2, '#2e5e38');
    band(ctx, x + 1 - w / 2, y, w, 1, '#3e7248');
  }
  band(ctx, x - 1, yb - 28, 4, 3, '#3e7248');
}
function missionFar(ctx, V) {
  if (!inView(V, 700, 60)) return;
  const x = X(V, 700), y = V.horizon - 14;
  band(ctx, x, y, 26, 14, '#d8d0bc'); band(ctx, x - 2, y - 4, 30, 4, '#c2b8a0');
  band(ctx, x + 10, y - 9, 5, 9, '#d8d0bc'); band(ctx, x + 9, y - 11, 7, 2, '#8a8068');
  band(ctx, x + 12, y - 8, 1, 6, '#2e2a22');
}
function headframe(ctx, V) {
  const x = X(V, 560); if (x < -50 || x > V.w + 50) return;
  const yb = V.wl - 2;
  // trestle legs
  for (let i = 0; i < 3; i++) {
    band(ctx, x - 14 + i * 12, yb - 26 - i * 6, 2, 10 + i * 6, '#5e4a34');
    band(ctx, x + 13 - i * 12, yb - 26 - i * 6, 2, 10 + i * 6, '#4e3e2c');
  }
  band(ctx, x - 16, yb - 26, 32, 2, '#6e5840');
  // the wheel above the shaft
  band(ctx, x - 5, yb - 40, 10, 12, '#3a3228');
  band(ctx, x - 4, yb - 39, 8, 10, '#2a241e');
  for (let r = 0; r < 10; r += 3) { band(ctx, x - 4 + (r % 2) * 6, yb - 39 + r, 2, 1, '#5a5248'); band(ctx, x - 4, yb - 39 + r, 8, 1, r % 2 ? '#443c34' : '#2a241e'); }
  band(ctx, x - 6, yb - 42, 12, 2, '#1a1614');
  // cable down the shaft
  band(ctx, x, yb - 30, 1, 16, '#26221e');
  band(ctx, x - 10, yb - 2, 20, 2, '#3a342c');  // shaft mouth
}
function shackRow(ctx, V) {
  for (let i = 0; i < 3; i++) {
    const x = X(V, 120 + i * 150), yb = V.wl - 2;
    if (x < -70 || x > V.w + 70) continue;
    const w = 56 + (i % 2) * 10, h = 30 - (i % 2) * 3;
    band(ctx, x, yb - h, w, h, i % 2 ? '#8a8878' : '#7a7468');
    for (let c = 0; c < w; c += 5) band(ctx, x + c, yb - h, 1, h, '#6a6458');   // corrugated
    band(ctx, x - 3, yb - h - 5, w + 6, 5, '#5e584c'); band(ctx, x - 3, yb - h - 5, w + 6, 1, '#767062');
    band(ctx, x + 8, yb - 26, 10, 26, '#2e2824');                              // doorway
    band(ctx, x + w - 16, yb - h + 6, 6, 6, '#3e3a34'); band(ctx, x + w - 16, yb - h + 6, 6, 1, '#5e584c');
  }
}
function mullock(ctx, V) {
  const x = X(V, 420);
  if (x < -80 || x > V.w + 80) return;
  const yb = V.wl - 2;
  for (let i = 0; i < 3; i++) {
    const mx = x + (i - 1) * 40, w = 34 + i * 8;
    for (let r = 0; r < 9; r++) band(ctx, mx - w / 2 + (8 - r) * 2, yb - 9 + r, w - (8 - r) * 4, 1, r % 2 ? '#8a8074' : '#7a7268');
  }
  // the open pit: a grey bowl cut into red ground
  const px = x + 8, pw = 46;
  for (let r = 0; r < 12; r++) {
    const w = pw - r * 3;
    band(ctx, px - w / 2, yb - 12 + r, w, 1, r < 4 ? '#9a8e80' : '#6e6458');
  }
  band(ctx, px - pw / 2, yb - 13, pw, 1, '#b0a494');
}
// Copenhagen after the bombardment: three roofless gables with the fires
// still burning inside. Backlit by the glow of the fires behind them, with
// ember-lit ragged tops and burning window mouths, so they read against the
// night instead of sinking into it.
function burntGables(ctx, V) {
  for (const wx of [290, 370, 450]) hear(V, 'fire', wx, 30, 1.6);   // the fires still burning inside the row
  const x0 = X(V, 250);
  if (x0 > V.w || x0 < -260) return;
  const yb = V.wl - 2, fl = flicker(V, 7);
  // the glow of the fires behind the row: stepped bands rising off the ground
  const glowC = ['#33222e', '#46262c', '#5e2e28'], gw = 78 * 3 + 10;
  for (let c = 0; c < gw; c += 2) {   // a ragged plume of firelight, highest where the fires are
    const u = c / gw, hgt = Math.round((34 + 26 * Math.sin(u * Math.PI)) * (0.85 + 0.15 * Math.sin(c * 0.31 + V.t * 1.3)) + V.noise(c * 1.7) * 6);
    for (let b = 0; b < 3; b++) { const hh = Math.round(hgt * [1, 0.72, 0.48][b]); band(ctx, x0 - 14 + c, yb - hh, 2, hh, glowC[b]); }
  }
  for (let i = 0; i < 3; i++) {
    const x = x0 + i * 78, w = 58, h = 44 - (i % 2) * 6;
    const wall = i === 1 ? '#3e322c' : '#4a3c32', dark = '#2a221e';
    band(ctx, x, yb - h, w, h, wall);
    for (let r = 2; r < h; r += 3) band(ctx, x, yb - h + r, w, 1, dark);   // brick courses
    // roofless ragged gable, its broken top edge lit by the fire behind
    for (let c = 0; c <= w / 2; c++) {
      const t = yb - h - Math.max(0, 10 - c * 2) - (V.noise(i * 31 + c) > 0.7 ? 1 : 0);
      band(ctx, x + c, t, 1, yb - h - t + 2, wall); band(ctx, x + w - 1 - c, t, 1, yb - h - t + 2, wall);
      const ember = V.noise(i * 17 + c * 3) > 0.45 ? '#e07a3a' : '#a8482a';
      band(ctx, x + c, t, 1, 1, ember); band(ctx, x + w - 1 - c, t, 1, 1, V.noise(i * 13 + c) > 0.5 ? '#e07a3a' : '#a8482a');
    }
    // window mouths with the fire still in them
    [[4, 8, 3, 6], [w - 12, 10, 4, 7], [w / 2 - 2, 14, 4, 8]].forEach(([dx, dy, ww, hh], k) => {
      band(ctx, x + dx - 1, yb - h + dy - 1, ww + 2, hh + 2, '#1a1412');
      band(ctx, x + dx, yb - h + dy + (hh >> 1), ww, hh - (hh >> 1), fl > 0.5 ? '#e88a3a' : '#c8642e');
      band(ctx, x + dx, yb - h + dy, ww, hh >> 1, '#6a2a20');
    });
    for (let k = 0; k < 6; k++) band(ctx, x + 6 + V.noise(i * 9 + k) * (w - 12), yb - h + 2 + k * 3, 2, 1, '#221a14');   // soot
    // embers glowing in the rubble at its foot
    for (let k = 0; k < 5; k++) band(ctx, x + 4 + Math.floor(V.noise(i * 7 + k) * (w - 8)), yb - 1, 2, 1, (k + Math.floor(V.t * 3)) % 3 ? '#a8482a' : '#f0a040');
    if (V.lamps) V.lamps.push({ x: x + w / 2, y: yb, r: 0, pool: w / 2 + 8, up: 8 });   // the embers light the street in front
  }
  // smoke still rising, lit from below
  for (let k = 0; k < 5; k++) {
    const sx = x0 + 78 + 20 + Math.sin(V.t * 0.6 + k) * 3, sy = V.wl - 54 - k * 9;
    band(ctx, sx, sy, 3, 3, k % 2 ? '#4a3e44' : '#5a4a4e');
    band(ctx, sx, sy + 2, 3, 1, '#7a4a3a');
  }
}
function rampartCannon(ctx, V) {
  const x = X(V, 660); if (x < -60 || x > V.w + 60) return;
  const yb = V.wl - 4;
  // earthen bank with stone face
  for (let r = 0; r < 12; r++) band(ctx, x - 40 + r * 2, yb - r, 80 - r * 4, 1, r < 5 ? '#5e6a3e' : '#6e6252');
  band(ctx, x - 36, yb, 72, 2, '#8a7c68');
  // gun on the crest
  band(ctx, x - 10, yb - 15, 20, 3, '#2e2a28'); band(ctx, x + 6, yb - 17, 8, 3, '#1e1c1a');
  band(ctx, x - 8, yb - 12, 3, 3, '#3a352e'); band(ctx, x + 5, yb - 12, 3, 3, '#3a352e');
  band(ctx, x - 12, yb - 14, 4, 2, '#4a443c');
}
function smokeNight(ctx, V) {
  for (let k = 0; k < 7; k++) {
    const sx = Math.round(340 + k * 60 + Math.sin(V.t * 0.4 + k * 2) * 6 - V.cam * 0.85);
    const sy = Math.round(V.horizon * 0.35 + k * 5);
    band(ctx, sx, sy, 3, 2, k % 2 ? '#3c3a4a' : '#464454');
    band(ctx, sx + 2, sy - 2, 2, 2, '#3c3a4a');
  }
  // ember glow low over the ruins
  ctx.save(); ctx.globalAlpha = 0.10 + 0.05 * flicker(V, 3);
  ctx.fillStyle = '#d86a3a';
  ctx.fillRect(0, V.horizon - 8, V.w, 8);
  ctx.restore();
}
function bastion(ctx, V) {
  const x = X(V, 480); if (x < -120 || x > V.w + 120) return;
  const yb = V.wl - 2;
  band(ctx, x - 70, yb - 20, 140, 20, '#6e6a5c');
  for (let r = 0; r < 6; r++) band(ctx, x - 70, yb - 18 + r * 3, 140, 1, '#5e5a4e');
  band(ctx, x - 74, yb - 22, 148, 4, '#7e7a6c');  // turf cap
  band(ctx, x - 74, yb - 22, 148, 1, '#8ea06a');
  // gun embrasure + fence
  band(ctx, x - 8, yb - 14, 14, 8, '#26241f');
  for (let i = 0; i < 8; i++) band(ctx, x - 60 + i * 15, yb - 24, 1, 4, '#4a4438');
}
function fortressTowerFar(ctx, V) {
  const x = X(V, 640); if (x < -70 || x > V.w + 70) return;
  fortressTowerAt(ctx, V, x);
}
function fortressTowerAt(ctx, V, x) {
  const yb = V.wl - 2;
  // sandstone tower with corner bastion
  for (let r = 0; r < 52; r++) {
    const w = 46 - Math.round(r * 0.18);
    band(ctx, x - w / 2, yb - r, w, 1, '#b0a88e');
    band(ctx, x - w / 2, yb - r, 2, 1, '#8e8872');
  }
  for (let r = 0; r < 52; r += 6) band(ctx, x - 18, yb - r, 36, 1, '#9a927a');
  // windows
  for (let r = 8; r < 46; r += 12) { band(ctx, x - 3, yb - r - 6, 5, 7, '#2a2620'); band(ctx, x + 8, yb - r - 6, 5, 7, '#2a2620'); }
  // copper spire with the weather vane
  for (let r = 0; r < 14; r++) band(ctx, x - (8 - r / 2), yb - 52 - r, 16 - r, 1, r < 7 ? '#4e6a5e' : '#3e5a50');
  band(ctx, x, yb - 70, 1, 6, '#1e1c1a'); band(ctx, x - 3, yb - 68, 6, 1, '#1e1c1a');
  band(ctx, x - 2, yb - 56, 4, 4, '#5a7268');
}
function fortressTower(ctx, V) {
  const x = X(V, 130); if (x < -70 || x > V.w + 70) return;
  fortressTowerAt(ctx, V, x);
}
function galeas(ctx, V) {
  const x = Math.round(560 - V.cam * 0.82); if (x < -60 || x > V.w + 60) return;
  const y = V.horizon + 6;
  band(ctx, x - 22, y, 44, 4, '#4a3628'); band(ctx, x - 22, y + 4, 44, 2, '#382a20');
  band(ctx, x + 16, y - 2, 8, 2, '#4a3628');                    // bow
  band(ctx, x, y - 34, 1, 34, '#38302a'); band(ctx, x - 12, y - 26, 1, 26, '#38302a'); // masts
  band(ctx, x - 6, y - 30, 6, 12, '#d8d4c4'); band(ctx, x + 1, y - 26, 5, 10, '#c8c4b4');
  band(ctx, x - 17, y - 22, 5, 8, '#c8c4b4');
  band(ctx, x - 12, y - 30, 12, 1, '#3a322c');                  // yard
  for (let i = 0; i < 4; i++) band(ctx, x + 2 + i * 3, y - 32 + i, 1, 3 + i, '#2e2a26');
}
function brickGables(ctx, V) {
  const x0 = X(V, 210);
  if (x0 > V.w || x0 < -300) return;
  for (let i = 0; i < 4; i++) {
    const x = x0 + i * 72, yb = V.wl - 2, w = 54, h = 58 - (i % 2) * 10;
    const wc = i % 2 ? '#8a5a3c' : '#9a6a48';
    band(ctx, x, yb - h, w, h, wc);
    for (let r = 0; r < h; r += 3) band(ctx, x, yb - h + r + (r / 3) % 2, w, 1, '#7a4e32');
    // stepped gable
    for (let c = 0; c <= w / 2; c += 2) band(ctx, x + c, yb - h - Math.max(0, 14 - c * 1.4), 2, 2, wc);
    for (let c = 0; c <= w / 2; c += 2) band(ctx, x + w - 2 - c, yb - h - Math.max(0, 14 - c * 1.4), 2, 2, wc);
    band(ctx, x + 6, yb - h + 10, 8, 10, '#2e2824'); band(ctx, x + w - 14, yb - h + 12, 8, 10, '#2e2824');
    band(ctx, x + w / 2 - 4, yb - h - 6, 8, 6, '#c8b8a0');   // hoist beam loft
  }
}
function printshop(ctx, V) {
  const x = X(V, 430); if (x < -80 || x > V.w + 80) return;
  const yb = V.wl - 2;
  band(ctx, x, yb - 40, 64, 40, '#b8a878'); band(ctx, x, yb - 40, 64, 3, '#d0c290');
  band(ctx, x + 26, yb - 28, 12, 28, '#3a3228');                // the workshop door
  band(ctx, x + 26, yb - 28, 12, 1, '#c8b070');
  band(ctx, x + 8, yb - 30, 10, 12, '#f2d88a'); band(ctx, x + 46, yb - 30, 10, 12, '#f2d88a');
  band(ctx, x + 8, yb - 30, 10, 1, '#6a5a3a'); band(ctx, x + 46, yb - 30, 10, 1, '#6a5a3a');
  // the wrought-iron sign bracket with a blank plate
  band(ctx, x + 32, yb - 44, 1, 6, '#26241e'); band(ctx, x + 32, yb - 44, 14, 1, '#26241e');
  band(ctx, x + 38, yb - 43, 1, 5, '#26241e');
  band(ctx, x + 36, yb - 40, 10, 7, '#e8e0cc'); band(ctx, x + 36, yb - 40, 10, 1, '#c8c0a8');
  // warm light on the pavement
  ctx.save(); ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#f2d88a'; ctx.fillRect(x - 4, yb - 2, 74, 4);
  ctx.restore();
}
function gasLamps(ctx, V) {
  lampPost(ctx, V, 140, true); lampPost(ctx, V, 330, true); lampPost(ctx, V, 560, false);
}
function nightWindows(ctx, V) {
  // a couple of lit windows high in the dark gables
  for (let i = 0; i < 4; i++) {
    const x = Math.round(120 + i * 90 - V.cam);
    if (x < -10 || x > V.w + 10) continue;
    band(ctx, x, V.wl - 40 + (i % 2) * 8, 6, 7, '#f2c86a');
    band(ctx, x, V.wl - 40 + (i % 2) * 8, 6, 1, '#d8a850');
  }
}
function thatchBarn(ctx, V) {
  const x = X(V, 620); if (x < -80 || x > V.w + 80) return;
  const yb = V.wl - 2;
  band(ctx, x, yb - 28, 58, 20, '#d8c878');
  for (let r = 0; r < 28; r += 2) band(ctx, x, yb - 28 + r, 58, 1, '#c2b060');
  for (let r = 0; r < 12; r++) {
    const w = 58 + r * 2;
    band(ctx, x - r, yb - 40 + r, w, 1, r % 2 ? '#c8a85a' : '#b8984e');
  }
  band(ctx, x - 2, yb - 41, 62, 1, '#8a7440');
  band(ctx, x + 10, yb - 27, 12, 27, '#5e4a34');  // barn door
  band(ctx, x, yb, 58, 3, '#8a8478');            // stone plinth
}
function hawthorn(ctx, V) {
  const x = X(V, 380); if (x < -20 || x > V.w + 20) return;
  const yb = V.wl - 2;
  band(ctx, x, yb - 10, 2, 10, '#5e4a38');
  // wind-bent crown
  for (let i = 0; i < 8; i++) {
    const cx = x + i * 2 - 2, cy = yb - 12 - Math.round(Math.sin(i * 0.8) * 3) - (i > 4 ? 3 : 0);
    band(ctx, cx, cy, 3, 2, i % 2 ? '#4e6a3e' : '#5e7a4a');
  }
  band(ctx, x + 4, yb - 14, 4, 2, '#6a8a54');
}
function heathMounds(ctx, V) {
  for (let i = 0; i < 10; i++) {
    const wx = 30 + i * 65, x = Math.round(wx - V.cam * 0.9);
    if (x < -30 || x > V.w + 30) continue;
    const y = V.horizon + 6 + (i % 3) * 8, w = 30 + (i % 3) * 10;
    for (let r = 0; r < 5; r++) band(ctx, x + (4 - r) * 3, y + r, w - (4 - r) * 6, 1, r % 2 ? '#6e5e6a' : '#7e6e76');
    band(ctx, x + 12, y, w - 24, 1, '#8e7e86');   // grass-grown crown
  }
}
function peatStack(ctx, V) {
  const x = X(V, 470); if (x < -40 || x > V.w + 40) return;
  const yb = V.wl - 2;
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 6 - r; c++)
      band(ctx, x + c * 6, yb - 4 - r * 4, 5, 3, '#3a3028');
  band(ctx, x - 1, yb - 18, 1, 14, '#6a5e46'); band(ctx, x + 29, yb - 18, 1, 14, '#6a5e46');
}
function waterMill(ctx, V) {
  const x = X(V, 250); if (x < -90 || x > V.w + 90) return;
  const yb = V.wl - 2;
  band(ctx, x - 34, yb - 34, 68, 34, '#5e4634');
  for (let c = 0; c < 68; c += 6) band(ctx, x - 34 + c, yb - 34, 1, 34, '#4e3a2a');
  for (let r = 0; r < 14; r++) {
    const w = 50 + r * 2;   // the roof widens down to its eaves
    band(ctx, x - w / 2, yb - 48 + r, w, 1, r % 2 ? '#8a4434' : '#7a3828');
  }
  band(ctx, x - 12, yb - 27, 10, 27, '#3a2c22');  // mill door
  band(ctx, x + 18, yb - 26, 8, 9, '#f2d88a'); band(ctx, x + 18, yb - 26, 8, 1, '#4a3a2a');
  // the undershot wheel in the river band
  const wy = yb + 4;
  for (let a = 0; a < 8; a++) {
    const px = x + 46 + Math.round(Math.cos(a * Math.PI / 4 + V.t * 0.8) * 12);
    const py = wy - 10 + Math.round(Math.sin(a * Math.PI / 4 + V.t * 0.8) * 10);
    band(ctx, px, py, 2, 2, '#3a3028');
  }
  band(ctx, x + 44, wy - 11, 6, 1, '#2a241e');
}
function factoryHall(ctx, V) {
  const x = X(V, 640); if (x < -120 || x > V.w + 120) return;
  const yb = V.horizon + 3;
  band(ctx, x - 70, yb - 34, 140, 34, '#a8503e');
  for (let r = 0; r < 34; r += 3) band(ctx, x - 70, yb - 34 + r + (r / 3) % 2, 140, 1, '#8e4234');
  for (let c = 0; c < 8; c++) band(ctx, x - 60 + c * 16, yb - 26, 6, 14, '#e8dcbe');
  band(ctx, x - 72, yb - 36, 144, 2, '#6e3028');
  // saw-tooth roofline
  for (let c = 0; c < 140; c += 10) band(ctx, x - 70 + c, yb - 38 - (c % 20 < 10 ? 0 : 2), 10, 2, '#5e3a30');
  // chimney with faint smoke
  band(ctx, x + 52, yb - 62, 10, 28, '#8e4a3a'); band(ctx, x + 52, yb - 62, 10, 2, '#6e382c');
  for (let k = 0; k < 4; k++) band(ctx, x + 55 + Math.sin(V.t * 0.5 + k) * 2, yb - 70 - k * 6, 4, 3, k % 2 ? '#a8a4a0' : '#b8b4b0');
}
function avenue(ctx, V) {
  for (let i = 0; i < 5; i++) treeRow(ctx, V, 90 + i * 130, 110 + i * 130, V.horizon + 2, 0.9, '#4e6a3e', '#3e5a34', i * 3);
}
function grainField(ctx, V) {
  const y = V.wl - 30;
  for (let wx = Math.floor(V.cam * 0.88 / 2) * 2; wx < V.cam * 0.88 + V.w; wx += 2) {
    const x = Math.round(wx - V.cam * 0.88);
    const sw = Math.round(Math.sin(V.t * 1.2 + wx * 0.09));
    band(ctx, x + sw, y, 1, 6 + (wx % 3), V.noise(wx * 0.4) > 0.5 ? '#c8a852' : '#b89848');
  }
}

/* ---- landmarks for chapters 25-30: Bangkok, Møn, Magleby, Nybøl 1940 ---- */
// Bangkok 1912: creosoted poles with a crossarm; two sagging wires between them
function powerLines(ctx, V) {
  const yb = V.wl - 2;
  for (let i = 0; i < 3; i++) {
    const x = X(V, 150 + i * 210);
    if (x < -40 || x > V.w + 40) continue;
    const top = yb - 52;
    band(ctx, x, top, 3, 52, '#4e3e30'); band(ctx, x, top, 3, 2, '#3e3024');
    band(ctx, x - 9, top + 3, 21, 2, '#4e3e30');        // crossarm
    band(ctx, x - 8, top + 5, 2, 2, '#3e3024'); band(ctx, x + 6, top + 5, 2, 2, '#3e3024');
    band(ctx, x + 9, top + 6, 1, 10, '#26221e');        // drop wire toward a roof
  }
  for (let i = 0; i < 2; i++) {
    const x1 = X(V, 150 + i * 210), x2 = X(V, 360 + i * 210);
    if (x1 < -40 || x2 < 0 || x2 > V.w + 40 || x2 <= x1) continue;
    for (let t = 0; t <= 24; t++) {
      const px = Math.round(x1 + (x2 - x1) * t / 24);
      const sag = Math.round(Math.sin(Math.PI * t / 24) * 5);
      band(ctx, px, V.wl - 50 + sag + (i ? 1 : 0), 2, 1, '#26221e');
    }
  }
}
// Bangkok: a Siamese Tramway wagon far down the street, trolley pole up
function tramway(ctx, V) {
  const x = X(V, 470); if (x < -80 || x > V.w + 80) return;
  const y = V.horizon + 2;
  band(ctx, x - 26, y - 12, 52, 12, '#5a6a5e');
  band(ctx, x - 26, y - 12, 52, 2, '#6a7a6e');
  band(ctx, x - 26, y, 52, 1, '#2e2824');
  for (let i = 0; i < 4; i++) band(ctx, x - 20 + i * 11, y - 8, 6, 5, '#c8d8dc');
  band(ctx, x - 26, y - 16, 2, 5, '#3a322a'); band(ctx, x - 24, y - 22, 1, 7, '#3a322a');
}
// Bangkok: a rice barge with mast and a small steam launch on the river band
function riverBarge(ctx, V) {
  const x = X(V, 90);
  if (x < -70 || x > V.w + 70) return;
  const y = V.horizon - 1;
  band(ctx, x - 18, y, 36, 3, '#4a3628');
  band(ctx, x - 12, y - 3, 22, 3, '#5e4a36');
  band(ctx, x + 4, y - 14, 1, 14, '#3a322a');
  band(ctx, x - 2, y - 9, 6, 4, '#d8d0bc');
  const lx = X(V, 620);
  if (lx < V.w + 60 && lx > -60) {
    band(ctx, lx - 8, y, 16, 2, '#3e4440');
    band(ctx, lx + 2, y - 6, 2, 6, '#26221e');
    for (let k = 0; k < 3; k++) band(ctx, lx + 3 + Math.round(Math.sin(V.t * 0.6 + k) * 2), y - 9 - k * 3, 3, 2, k % 2 ? '#a8a4a0' : '#b8b4b0');
  }
}
// Møn: the white chalk cliff — one solid mass along the horizon with a
// green cap, vertical striations and a debris fan meeting the sea band
function chalkCliff(ctx, V) {
  const x0 = X(V, 240);
  if (x0 > V.w + 320 || x0 < -320) return;
  const base = V.horizon, W = 300;
  for (let c = 0; c < W; c++) {
    const t = c / W;
    const h = Math.round(10 + 14 * Math.sin(Math.PI * t));
    const x = x0 + c;
    band(ctx, x, base - h, 1, h + 2, c % 7 < 5 ? '#ecead8' : '#dcd8c4');
    band(ctx, x, base - h, 1, 3, '#5e7a4a');
    if (c % 23 === 0) band(ctx, x, base - h + 4, 1, Math.max(2, h - 8), '#c8c2b2');
  }
  band(ctx, x0, base, W, 2, '#c8c2b2');
}
// Magleby 1665-1719: a row of low thatched cottages along the village street
function thatchRow(ctx, V) {
  const x0 = X(V, 160);
  if (x0 > V.w || x0 < -280) return;
  for (let i = 0; i < 3; i++) {
    const x = x0 + i * 92, yb = V.wl - 2, w = 64, h = 32 + (i % 2) * 4;
    band(ctx, x, yb - h, w, h, i % 2 ? '#c2b088' : '#d8c898');
    for (let r = 0; r < 12; r++) {
      const rw = w + r * 2;
      band(ctx, x - r, yb - h - 12 + r, rw, 1, r % 2 ? '#c8a85a' : '#b8984e');
    }
    band(ctx, x - 2, yb - h - 13, w + 4, 1, '#8a7440');
    band(ctx, x + 8, yb - 27, 10, 27, '#4e3a28');
    band(ctx, x + 40, yb - 14, 9, 9, '#f2e2b8'); band(ctx, x + 40, yb - 14, 9, 1, '#5e4a34');
    band(ctx, x, yb, w, 2, '#8a8478');
  }
}
// Nybøl 1940: a board henhouse with nest-box window and a wire run
function henhouse(ctx, V) {
  const x = X(V, 600); if (x < -60 || x > V.w + 60) return;
  const yb = V.wl - 2;
  band(ctx, x, yb - 16, 34, 16, '#5e4632');
  for (let r = 0; r < 10; r++) band(ctx, x - 2 - r, yb - 26 + r, 38 + r * 2, 1, r % 2 ? '#8a7448' : '#7a6440');
  band(ctx, x - 3, yb - 27, 42, 1, '#4a3e28');
  band(ctx, x + 4, yb - 10, 8, 10, '#26221e');            // the dark doorway
  band(ctx, x + 20, yb - 11, 7, 6, '#f2e2b8');            // the nest-box window
  for (let i = 0; i < 5; i++) band(ctx, x + 40 + i * 12, yb - 9, 1, 9, '#4e4438');
  for (let i = 0; i < 4; i++) band(ctx, x + 40, yb - 7, 48, 1, '#6e685c');
  for (let i = 0; i < 4; i++) band(ctx, x + 40, yb - 3, 48, 1, '#6e685c');
}
// Nybøl in November: dark trunks with a low lattice of bare branches
function bareTrees(ctx, V) {
  for (let i = 0; i < 4; i++) {
    const x = X(V, 200 + i * 130);
    if (x < -20 || x > V.w + 20) continue;
    const yb = V.wl - 2, h = 30 + (i % 2) * 8;
    band(ctx, x, yb - h, 3, h, '#4e4034');
    for (let b = 0; b < 5; b++) {
      const by = yb - h + 4 + b * 5, w = h - b * 6;
      band(ctx, x - Math.round(w / 4), by, Math.round(w / 2), 1, '#4e4034');
      band(ctx, x + Math.round(w / 4), by - 2, 1, 3, '#3e3228');
      band(ctx, x - Math.round(w / 4) - 1, by - 2, 1, 3, '#3e3228');
    }
  }
}

export const LMARK = { manorFar, stoneGate, palms, sugarMill, fieldWall, yerbaRows,
  araucaria, missionFar, headframe, shackRow, mullock, burntGables,
  rampartCannon, smokeNight, bastion, fortressTower, fortressTowerFar, galeas, brickGables,
  printshop, gasLamps, nightWindows, thatchBarn, hawthorn,
  powerLines, tramway, riverBarge, chalkCliff, thatchRow, henhouse, bareTrees,
  churchFar: (ctx, V) => churchFar(ctx, V, 540, 0.5),
  heathMounds, peatStack, waterMill, factoryHall, avenue, grainField };

// Knowtail Deco · « P*rnstar Martini » (1080×1920, 24 fps, 93 s). On screen the name is always written P*rnstar.
// The voice-over is the full ElevenLabs take (voix/vo-elevenlabs.mp3), cut into 14 lines (voix/L*.wav) placed at
// voix/starts.json. Every beat below sits on a word of those lines (voix/film_words.json, film time).
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import * as B from './engine/bulbs.js';
import { K, ground } from './knowtail.js';
import { coupe } from './glass.js';
const { C, seg, ss, eo, eio, ei, back, lerp, clamp, mix, rgba, TAU } = D;

export const W = 1080, H = 1920, DUR = 93.2;
const CX = W / 2;
const NAME = 'P*rnstar Martini';
const PM = '#F0A52E';                       // the app's colour for the drink

// ---------- subtitles: [first word time, text]; each card ends just before the next, the last of a line just after its speech ----------
const LINES = [
  [10.86, [[3.60, 'Trente millilitres de vodka vanille.'], [5.64, 'Vingt de liqueur de passion.'], [7.30, 'Trente de purée de passion.'], [9.26, 'Dix de sirop de vanille.']]],
  [15.94, [[11.31, `Le ${NAME} est devenu`], [13.22, 'un grand classique…'], [14.48, 'en moins d’un quart de siècle.']]],
  [24.02, [[16.72, 'Nous sommes à Londres, en 2002,'], [18.46, 'au Townhouse.'], [19.70, 'Le barman Douglas Ankrah'], [20.98, 'imagine un cocktail'], [21.86, 'sexy, fruité et gourmand.']]],
  [30.82, [[24.19, 'Il l’aurait d’abord appelé'], [25.38, 'Maverick Martini,'], [26.74, 'du nom d’un club du Cap,'], [28.00, 'avant de lui donner ce nom provocant,'], [29.94, 'fait pour qu’on en parle.']]],
  [37.60, [[31.23, 'L’idée d’origine :'], [32.68, 'croquer le fruit de la passion,'], [34.44, 'se rincer le palais avec le champagne,'], [36.40, 'puis déguster le cocktail.']]],
  [45.64, [[38.71, 'Malgré son nom,'], [39.66, 'ce n’est pas un vrai Martini.'], [41.16, 'Sa catégorie : short drink.'], [43.10, 'Quatre-vingt-dix millilitres,'], [44.16, 'sous la barre des dix centilitres.']]],
  [50.63, [[46.37, 'Son type : all day.'], [48.06, 'Fruité, à boire'], [49.12, 'à n’importe quel moment de la journée.']]],
  [56.38, [[51.26, 'Sa verrerie : la coupe.'], [52.98, 'Un verre à pied évasé,'], [54.20, 'pour les cocktails frappés'], [55.32, 'servis sans glace.']]],
  [64.24, [[57.15, 'Sa technique : le shaker.'], [58.96, 'On mire la coupe,'], [59.96, 'on la remplit de glace'], [60.74, 'pour la rafraîchir,'], [61.56, 'et on remplit de glace'], [62.76, 'la grande timbale du shaker.']]],
  [71.30, [[64.29, 'On verse les ingrédients'], [65.38, 'dans la petite timbale.'], [66.70, 'On vide la coupe,'], [67.78, 'on égoutte le shaker…'], [69.14, 'puis on frappe,'], [69.74, 'et on passe dans le verre rafraîchi.']]],
  [74.81, [[71.65, 'Un demi-fruit de la passion'], [72.62, 'pour garnir,'], [73.34, 'et un shot de champagne à côté.']]],
  [80.49, [[75.52, 'Son équilibre :'], [76.50, 'l’acidité de la passion,'], [77.90, 'la douceur de la vanille,'], [79.32, 'la force de la vodka.']]],
  [85.83, [[80.63, 'Le résultat : un cocktail'], [81.92, 'acidulé, fruité et gourmand,'], [84.22, 'à dix-huit pour cent d’alcool.']]],
];
export const SUBS = LINES.flatMap(([end, cards]) => cards.map(([a, x], i) => [a, +(i < cards.length - 1 ? cards[i + 1][0] - .06 : end + .05).toFixed(2), x]));

// ---------- beats (film time, on the words) ----------
const POUR = [[4.58, 5.30], [6.18, 6.80], [8.06, 8.80], [9.98, 10.40]];   // vodka vanille, liqueur, purée, sirop
const VOL = [30, 20, 30, 10], ML = ['30', '50', '80', '90'];
const POUR_COL = ['#EFE6CF', '#F2B33A', '#F0A52E', '#D9A86A'];
const STAGE_COL = ['#EFE6CF', '#F2C45A', '#F0A52E', '#EFA83A'], STAGE_A = [.35, .7, .9, .93];
const TITLE = 11.35, GARN = 13.66, SHOT_IN = 13.95;
const DOORS_A = [15.98, 16.3];
const LON_T = [0, 1, 2, 3, 4, 5].map(i => 17.14 + i * .07), Y2002 = 17.70, TOWN = 18.64;
const CUT_B = 20.90, BARMAN = 19.80, ROWS = [21.86, 22.82, 23.56];
const MAV = 25.38, CAP = 27.46, PROVOC = 29.02, SWAP = 29.32;
const DOORS_B = [30.87, 31.17];
const RIT = 31.78, RIT_T = [32.68, 34.54, 36.48], RIT_LBL = ['CROQUER', 'RINCER', 'DÉGUSTER'];
const SC = [38.10, 46.00, 51.25, 57.10, 75.15];                // category | type | glassware | technique | balance
const CLOSE = [87.0, 87.5];
// category
const FAKE = 40.14, CATEG = 41.32, NINETY = 43.10, LIMIT = 44.88;
// type
const ALLDAY = 46.62, SPIN = [47.22, 48.70], FRUIT = 48.06, HEURE = 49.88;
// glassware
const PIED = 53.34, EVASE = 53.56, FRAPPE_G = 54.74, NOICE = 55.76;
// technique: one medallion per step of the app's method
const STEP = [59.10, 62.94, 64.58, 66.82, 69.28, 71.74];
const STEP_LBL = ['MIRER · GLACER', 'GLACER LA TIMBALE', 'VERSER', 'VIDER · ÉGOUTTER', 'FRAPPER · PASSER', 'GARNIR'];
const ICE_C = 60.12, ICE_T = 62.48, POUR2 = [[64.58, 64.80], [64.86, 65.08], [65.14, 65.36], [65.42, 65.64]];
const ICE_OUT = 66.82, DRAIN = 67.84, JOIN = 68.98, SHAKE = [69.28, 69.98], PASS = [70.10, 70.90];
const GARN2 = 71.74, SHOT2 = 73.66;
// balance
const WEDGE = [75.70, 75.88, 76.06, 76.24], FRAC = VOL.map(v => v / 90);
const ING = ['VODKA', 'LIQUEUR', 'PURÉE', 'SIROP'];
const ROLE = [76.60, 77.98, 79.42], ROLE_W = [2, 3, 0], ROLE_LBL = ['ACIDITÉ', 'DOUCEUR', 'FORCE'];
const BLEND = [80.80, 81.80], TASTE = [81.92, 83.10, 83.72], TAV = 84.60;
const WORD = 88.00, TAG = 89.20, OUTRO = [89.0, 89.6], OUT = [91.6, 92.7];

export function events() {
  const ev = [];
  ev.push({ t: 0.0, type: 'jingle' }, { t: 1.15, type: 'ting' }, { t: 3.05, type: 'doors_open' });
  POUR.forEach(([a, b], i) => ev.push({ t: a, type: 'pour', dur: b - a, i }, { t: a + .02, type: 'bulb', i, note: ['F5', 'A5', 'C6', 'D6'][i], v: .32 }));
  ev.push({ t: TITLE, type: 'title' }, { t: GARN, type: 'garnish' }, { t: SHOT_IN, type: 'slide' });
  ev.push({ t: DOORS_A[0], type: 'doors_close' }, { t: DOORS_A[1], type: 'doors_open' });
  LON_T.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['C5', 'E5', 'G5', 'A5', 'C6', 'E6'][i], v: .42 }));
  ev.push({ t: Y2002 - .3, type: 'badge' }, { t: TOWN - .3, type: 'sheen' });
  ev.push({ t: CUT_B - .1, type: 'whoosh2' }, { t: BARMAN, type: 'card' });
  ROWS.forEach((t, i) => ev.push({ t, type: 'row', i }));
  ev.push({ t: MAV, type: 'card' }, { t: CAP, type: 'cap' }, { t: PROVOC, type: 'strike' }, { t: SWAP, type: 'swap' });
  ev.push({ t: DOORS_B[0], type: 'doors_close' }, { t: DOORS_B[1], type: 'doors_open' }, { t: DOORS_B[0] - .05, type: 'fill', i: 0 });
  RIT_T.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['F5', 'A5', 'C6'][i], v: .4 }, { t, type: ['pop', 'clink', 'clink'][i] }));
  SC.slice(0, 5).forEach((b, i) => ev.push({ t: b - .35, type: 'doors_close' }, { t: b + .05, type: 'doors_open' }, { t: b - .4, type: 'fill', i: i + 1 }));
  ev.push({ t: FAKE + .06, type: 'strike' }, { t: NINETY, type: 'bulb', i: 0, note: 'A5', v: .4 }, { t: LIMIT, type: 'limit' });
  ev.push({ t: SPIN[0], type: 'clock', dur: SPIN[1] - SPIN[0] }, { t: SPIN[1], type: 'chime' }, { t: HEURE, type: 'sheen' });
  ev.push({ t: SC[2] + .1, type: 'glass_set' }, { t: PIED, type: 'draw' }, { t: EVASE + .05, type: 'draw' }, { t: FRAPPE_G - .2, type: 'sheen' }, { t: NOICE, type: 'strike' });
  STEP.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['C5', 'D5', 'F5', 'G5', 'A5', 'C6'][i], v: .42, step: true }));
  ev.push({ t: ICE_C, type: 'ice_drop' }, { t: ICE_T, type: 'ice_drop' });
  POUR2.forEach(([a, b], i) => ev.push({ t: a, type: 'pour', dur: b - a, i }));
  ev.push({ t: ICE_OUT, type: 'ice_out' }, { t: DRAIN, type: 'drain' }, { t: JOIN + .22, type: 'join' }, { t: SHAKE[0], type: 'shake', dur: SHAKE[1] - SHAKE[0] });
  ev.push({ t: PASS[0], type: 'pour', dur: PASS[1] - PASS[0], i: 4 }, { t: GARN2, type: 'garnish' }, { t: SHOT2, type: 'slide' });
  WEDGE.forEach((t, i) => ev.push({ t, type: 'wedge', i }));
  ROLE.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['A5', 'C6', 'E6'][i], v: .38 }));
  ev.push({ t: BLEND[0], type: 'blend' }, { t: TAV, type: 'tav' });
  ev.push({ t: CLOSE[0], type: 'doors_close' }, { t: CLOSE[1], type: 'jingle_end' }, { t: OUT[0], type: 'lights_out' });
  return ev.sort((a, b) => a.t - b.t);
}

// ---------- shared pieces ----------
function bg(g) { const gr = ground(); D.ground(g, W, H, { top: gr.top, bot: gr.bot, vig: .5 }); }
function plainText(g, txt, x, y, { size, font, weight = '', color, track = 0, alpha = 1, shadow = true, align = 'center' }) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.font = `${weight} ${size}px ${font}`.trim(); if ('letterSpacing' in g) g.letterSpacing = `${track}px`;
  g.textAlign = align; g.textBaseline = 'alphabetic';
  const dx = align === 'center' ? track / 2 : 0;
  if (shadow) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(txt, x + dx + size * .02, y + size * .04); }
  g.fillStyle = color; g.fillText(txt, x + dx, y); g.restore();
}
function zoom(g, cx, cy, s) { g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy); }
const off = {};
function layer(key) {
  if (!off[key]) { const c = document.createElement('canvas'); c.width = W; c.height = H; off[key] = c; }
  const c = off[key], h = c.getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, W, H); return [c, h];
}
const flash = (t, a, d = .5) => (t >= a && t < a + d ? 1 - (t - a) / d : 0);
function goldWord(g, txt, x, y, size, a, font = 'Italiana', align = 'center') { if (a > 0) T.goldText(g, txt, x, y, { size, font, alpha: a, track: 2, align }); }
function stage(g, { tint = C.gold1, a = .06 } = {}) {
  bg(g);
  D.sunburst(g, CX, 980, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(tint, a) });
  D.chevrons(g, 0, W, 1530, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .22) });
}
function chapter(g, t, text, sub, t0) {
  T.titleBar(g, text, CX, 300, { p: seg(t, t0, t0 + 1.3), size: 100, track: 2, sub, subSize: 28, sheen: .45, wings: false, pad: 64 });
}
function bracket(g, a, b, p, tick = 16, vertical = true) {
  if (p <= 0) return;
  D.gline(g, [a, [lerp(a[0], b[0], p), lerp(a[1], b[1], p)]], { w: 2.2, glow: .3 });
  const tk = ([x, y]) => vertical ? [[x - tick, y], [x + tick, y]] : [[x, y - tick], [x, y + tick]];
  D.gline(g, tk(a), { w: 2.2 }); if (p >= 1) D.gline(g, tk(b), { w: 2.2 });
}
function strike(g, x0, y0, x1, y1, p, w = 5) {
  if (p <= 0) return;
  D.glow(g, lerp(x0, x1, p), lerp(y0, y1, p), 60, '#ff6a6a', .3 * (1 - p * .5));
  D.gline(g, [[x0, y0], [lerp(x0, x1, p), lerp(y0, y1, p)]], { w, color: '#E8566B', cap: 'round' });
}
const coupeLevelY = (rimY, R, level) => rimY + R * .62 * (1 - level);

// ---------- props ----------
// half a passion fruit seen at an angle: purple rind, golden pulp, dark seeds
function passionHalf(g, x, y, r, { rot = 0, alpha = 1 } = {}) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(rot);
  const ry = r * .52;
  g.beginPath(); g.ellipse(0, r * .12, r, ry * 1.15, 0, 0, Math.PI); g.fillStyle = '#3C1630'; g.fill();          // the shell below the cut
  g.beginPath(); g.ellipse(0, 0, r, ry, 0, 0, TAU); g.fillStyle = '#5A2448'; g.fill();
  g.beginPath(); g.ellipse(0, 0, r * .9, ry * .88, 0, 0, TAU); g.fillStyle = '#F4E6C2'; g.fill();              // pith
  g.beginPath(); g.ellipse(0, 0, r * .8, ry * .76, 0, 0, TAU);
  const gr = g.createRadialGradient(-r * .2, -ry * .2, 0, 0, 0, r * .8); gr.addColorStop(0, '#FFD45A'); gr.addColorStop(1, '#E59A12'); g.fillStyle = gr; g.fill();
  for (let i = 0; i < 26; i++) {
    const a = D.hash(i * 3.3) * TAU, d = Math.sqrt(D.hash(i * 7.9)) * .7;
    g.beginPath(); g.ellipse(Math.cos(a) * r * d, Math.sin(a) * ry * d, r * .045, r * .03, a, 0, TAU); g.fillStyle = '#2A1206'; g.fill();
  }
  D.gline(g, D.arcPts(0, 0, r, 0, TAU, 64, ry), { w: 1.6, alpha: .8 });
  g.restore();
}
// a shot glass of champagne: straight sides, heavy base, rising bubbles
function shotGlass(g, cx, baseY, w, h, { level = .8, t = 0, alpha = 1 } = {}) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha;
  const wt = w / 2, wb = w * .42, top = baseY - h, heavy = h * .2, ry = w * .1;
  const L = y => lerp(wb, wt, (baseY - y) / h);
  g.save(); g.translate(cx, baseY + ry * .4); g.scale(1, .2); D.glow(g, 0, 0, w * .8, '#000000', .6); g.restore();
  const body = D.toPath([[cx - wt, top], [cx + wt, top], [cx + wb, baseY], [cx - wb, baseY]], true);
  g.fillStyle = rgba(C.ivory, .07); g.fill(body);
  const floorY = baseY - heavy, ly = floorY - (floorY - top) * level;
  if (level > 0) {
    const lp = D.toPath([[cx - L(ly) * .88, ly], [cx + L(ly) * .88, ly], [cx + L(floorY) * .88, floorY], [cx - L(floorY) * .88, floorY]], true);
    const gr = g.createLinearGradient(cx - wt, 0, cx + wt, 0); gr.addColorStop(0, '#B89A4A'); gr.addColorStop(.4, '#F6E7A8'); gr.addColorStop(1, '#A88A3A');
    g.save(); g.globalAlpha *= .85; g.fillStyle = gr; g.fill(lp); g.restore();
    for (let i = 0; i < 9; i++) {
      const ph = (t * .7 + D.hash(i * 4.1)) % 1, bx = cx + (D.hash(i * 9.3) - .5) * w * .6, by = lerp(floorY - 6, ly + 6, ph);
      g.beginPath(); g.arc(bx, by, 2 + 2 * D.hash(i), 0, TAU); g.fillStyle = rgba('#FFFBEA', .8 * Math.sin(ph * Math.PI)); g.fill();
    }
    D.gline(g, D.arcPts(cx, ly, L(ly) * .88, 0, TAU, 32, ry * .8), { w: 1.1, color: '#FFF6D0' });
  }
  D.gline(g, [[cx - wt, top], [cx - wb, baseY]], { w: 2.2 }); D.gline(g, [[cx + wt, top], [cx + wb, baseY]], { w: 2.2 });
  D.gline(g, D.arcPts(cx, top, wt, 0, TAU, 40, ry), { w: 1.8, sheen: .6 });
  D.gline(g, D.arcPts(cx, baseY, wb, 0, Math.PI, 24, ry * .8), { w: 2.2 });
  D.gline(g, D.arcPts(cx, floorY, L(floorY) * .88, 0, Math.PI, 24, ry * .7), { w: 1, alpha: .6 });
  g.restore();
}
// the V-shaped cocktail glass (the « vrai Martini »)
function martiniGlass(g, cx, rimY, R, { level = .7, color = '#DCE8D8', alpha = 1 } = {}) {
  g.save(); g.globalAlpha *= alpha;
  const depth = R * .95, apex = rimY + depth, stemH = R * 1.05, footY = apex + stemH, ry = R * .09;
  g.save(); g.translate(cx, footY + 6); g.scale(1, .12); D.glow(g, 0, 0, R * .9, '#000000', .55); g.restore();
  g.fillStyle = rgba(C.ivory, .06); g.fill(D.toPath([[cx - R, rimY], [cx + R, rimY], [cx, apex]], true));
  if (level > 0) {
    const ly = apex - depth * level, hw = R * level;
    const gr = g.createLinearGradient(cx - hw, 0, cx + hw, 0); gr.addColorStop(0, mix(color, '#000', .3)); gr.addColorStop(.35, mix(color, '#fff', .3)); gr.addColorStop(1, mix(color, '#000', .35));
    g.save(); g.globalAlpha *= .55; g.fillStyle = gr; g.fill(D.toPath([[cx - hw, ly], [cx + hw, ly], [cx, apex - 4]], true)); g.restore();
    D.gline(g, D.arcPts(cx, ly, hw, 0, TAU, 40, ry * level), { w: 1.2, color: mix(color, '#fff', .5) });
  }
  D.gline(g, [[cx - R, rimY], [cx, apex], [cx + R, rimY]], { w: 2.6, sheen: .4 });
  D.gline(g, D.arcPts(cx, rimY, R, 0, TAU, 60, ry), { w: 2, sheen: .6 });
  D.gline(g, [[cx, apex], [cx, footY]], { w: 3 });
  D.gline(g, D.arcPts(cx, footY, R * .5, 0, TAU, 40, R * .08), { w: 2.2 });
  // an olive on a pick
  D.gline(g, [[cx + R * .5, rimY - R * .3], [cx - R * .05, apex - depth * .3]], { w: 2.4, color: C.gold2 });
  g.beginPath(); g.ellipse(cx + R * .1, apex - depth * .42, R * .11, R * .085, -.5, 0, TAU); g.fillStyle = '#6F7F2A'; g.fill();
  g.beginPath(); g.arc(cx + R * .14, apex - depth * .44, R * .03, 0, TAU); g.fillStyle = '#C23A2E'; g.fill();
  g.restore();
  return { footY };
}
function iceCube(g, x, y, s, rot, tint = '#CFE6F0', a = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  const h = s / 2, d = s * .28;
  const front = [[-h, -h + d], [h - d, -h + d], [h - d, h], [-h, h]], topF = [[-h, -h + d], [-h + d, -h], [h, -h], [h - d, -h + d]], side = [[h - d, -h + d], [h, -h], [h, h - d], [h - d, h]];
  const tone = mix(tint, '#ffffff', .55), fill = (p, al) => { g.fillStyle = rgba(tone, al); g.fill(D.toPath(p, true)); };
  fill(front, .3); fill(topF, .5); fill(side, .2);
  for (const p of [front, topF, side]) { g.strokeStyle = rgba(C.goldHi, .6); g.lineWidth = 1.2; g.stroke(D.toPath(p, true)); }
  g.restore();
}
// a Boston shaker tin: tapered, satin steel with gold keylines; drawn about its base centre, `rot` tilts it about that point
function tin(g, cx, baseY, wTop, wBot, h, { rot = 0, fill = 0, color = PM, alpha = 1, inverted = false } = {}) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.translate(cx, baseY); g.rotate(rot); if (inverted) g.scale(1, -1);
  const ht = wTop / 2, hb = wBot / 2, ry = wTop * .09;
  const body = D.toPath([[-ht, -h], [ht, -h], [hb, 0], [-hb, 0]], true);
  const gr = g.createLinearGradient(-ht, 0, ht, 0);
  gr.addColorStop(0, '#5E5A57'); gr.addColorStop(.18, '#E9E6E1'); gr.addColorStop(.32, '#9C9893'); gr.addColorStop(.62, '#CFCBC5'); gr.addColorStop(1, '#4A4643');
  g.fillStyle = gr; g.fill(body);
  for (let i = 1; i < 4; i++) D.gline(g, [[-lerp(hb, ht, i * .07), -h * i * .07], [lerp(hb, ht, i * .07), -h * i * .07]], { w: 1, alpha: .35 });
  D.gline(g, [[-ht, -h], [-hb, 0]], { w: 2.2 }); D.gline(g, [[ht, -h], [hb, 0]], { w: 2.2 });
  D.gline(g, D.arcPts(0, 0, hb, 0, Math.PI, 28, ry * .8), { w: 2.2 });
  // the open mouth: dark inside, the liquid if any
  g.beginPath(); g.ellipse(0, -h, ht, ry, 0, 0, TAU); g.fillStyle = '#1A1210'; g.fill();
  if (fill > 0) { g.beginPath(); g.ellipse(0, -h, ht * .9, ry * .8, 0, 0, TAU); g.fillStyle = rgba(color, .35 + .6 * fill); g.fill(); }
  D.gline(g, D.arcPts(0, -h, ht, 0, TAU, 48, ry), { w: 2, sheen: .6 });
  g.restore();
}

// ---------- 1 · the Knowtail ident ----------
function ident(g, t, k, { wordHit = 0, tagHit = 0, outro = 0 } = {}) {
  bg(g);
  const cy = 980, dy = 80;
  D.sunburst(g, CX, cy, { rays: 64, r0: 260, r1: 1500, mode: 'wedges', colorA: rgba(C.gold1, .07 * ss(seg(k, .1, .5))) });
  D.sunburst(g, CX, cy, { rays: 48, r0: 300, r1: 300 + 220 * eo(seg(k, .25, .6)), mode: 'lines', w: 1.4, alpha: .55 });
  D.archFrame(g, CX, 1090 + dy, 560, 760, { rings: 2, gap: 14, steps: 3, crown: 'round', burst: false, part: ss(seg(k, .05, .45)), fill: k > .4 ? rgba(C.ink, .6 * ss(seg(k, .4, .55))) : null });
  const ga = ss(seg(k, .2, .42));
  if (ga > 0) {
    g.save(); g.globalAlpha *= ga; g.translate(0, (1 - ga) * 30);
    coupe(g, CX, 700 + dy, 190, { color: K.coupe, level: .84 * eio(seg(k, .3, .62)), t, zest: k > .58 });
    g.restore();
  }
  const yW = 1270 + dy, wa = ss(seg(k, .55, .72));
  plainText(g, 'Knowtail', CX, yW + (1 - wa) * 40, { size: 150, font: 'DMSerif', color: mix(K.bg, '#ffffff', wordHit * .5), alpha: wa });
  if (wordHit > 0) D.glow(g, CX, yW - 50, 420, C.glowCol, .18 * wordHit);
  const rl = eo(seg(k, .68, .8));
  if (rl > 0) D.gline(g, [[CX - 66 * rl, yW + 64], [CX + 66 * rl, yW + 64]], { w: 4, sheen: lerp(-.2, 1.2, seg(k, .7, 1)) });
  const ta = ss(seg(k, .74, .9));
  plainText(g, 'L’ATELIER DU BARMAN', CX, yW + 150, { size: 38, font: 'Josefin', weight: 600, color: mix(K.rose, '#ffffff', tagHit * .5), track: 12, alpha: ta });
  const fo = back(seg(k, .82, 1));
  if (fo > 0) {
    D.fan(g, CX - 390, yW + 137, 22 * fo, { a0: Math.PI / 2, a1: Math.PI * 1.5, ribs: 5, fill: C.gold1, ring: .3 });
    D.fan(g, CX + 390, yW + 137, 22 * fo, { a0: -Math.PI / 2, a1: Math.PI / 2, ribs: 5, fill: C.gold1, ring: .3 });
  }
  const sp = seg(k, .86, 1); if (sp > 0 && sp < 1) D.sparkle(g, CX + 205, 690, 34 * Math.sin(sp * Math.PI));
  if (outro > 0) {
    g.save(); g.font = '400 24px Josefin'; g.textAlign = 'center'; g.fillStyle = rgba(K.rose, .85 * outro);
    g.fillText('L’abus d’alcool est dangereux pour la santé,', CX, 1640); g.fillText('à consommer avec modération.', CX, 1674); g.restore();
  }
  D.vignette(g, W, H, .35);
}
function splitLeaves(g, src, k) {
  const o = eio(k) * (W / 2 + 40);
  for (const s of [-1, 1]) {
    g.save(); g.beginPath(); g.rect(s < 0 ? -o : W / 2 + o, 0, W / 2, H); g.clip();
    g.drawImage(src, s * o, 0); g.restore();
    const x = s < 0 ? W / 2 - o : W / 2 + o;
    if (k < 1) D.gline(g, [[x, 0], [x, H]], { w: 2.4, glow: .8 * (1 - k) });
  }
  if (k > 0 && k < .5) D.glow(g, W / 2, H / 2, 600, C.glowCol, .25 * (1 - k * 2));
}
function doorLeaves(g, k) {
  if (k <= 0) return;
  const o = eio(k) * W / 2;
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? o - W / 2 : W - o, w = W / 2;
    g.save();
    const gr = g.createLinearGradient(x0, 0, x0 + w, 0); gr.addColorStop(0, C.panelB); gr.addColorStop(.5, C.panelA); gr.addColorStop(1, C.panelB);
    g.fillStyle = gr; g.fillRect(x0, 0, w, H);
    D.gline(g, D.rectPts(x0 + 26, 26, w - 52, H - 52), { w: 2.2 });
    D.gline(g, D.rectPts(x0 + 40, 40, w - 80, H - 80), { w: 1 });
    D.chevrons(g, x0 + 60, x0 + w - 60, H * .5 - 520, { n: 4, h: 20, rows: 3, gap: 12 });
    D.chevrons(g, x0 + 60, x0 + w - 60, H * .5 + 470, { n: 4, h: 20, rows: 3, gap: 12 });
    g.restore();
  }
  if (k > .96) {
    D.fan(g, W / 2, H / 2, 140, { a0: 0, a1: TAU, ribs: 16, fill: C.burgD, ring: .25 });
    D.gline(g, [[W / 2, 0], [W / 2, H]], { w: 2.6, glow: .5 });
  }
}

// ---------- 2 · the four pours ----------
function pourMix(t) {
  let ml = 0, col = STAGE_COL[0], a = STAGE_A[0];
  POUR.forEach(([s, e], i) => {
    const p = ss(seg(t, s, e)); ml += p * VOL[i];
    if (p > 0) { col = i ? mix(STAGE_COL[i - 1], STAGE_COL[i], p) : STAGE_COL[0]; a = i ? lerp(STAGE_A[i - 1], STAGE_A[i], p) : STAGE_A[0]; }
  });
  return { lvl: ml / 90, col, a };
}
function pours(g, t) {
  bg(g);
  g.save();
  zoom(g, CX, 1150, lerp(1.0, 1.06, ss(seg(t, 3.3, 15.9))));
  D.sunburst(g, CX, 1180, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(C.gold1, .06) });
  D.chevrons(g, 0, W, 1520, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .35) });
  D.archFrame(g, CX, 1500, 820, 1160, { rings: 3, gap: 14, steps: 3, crown: 'round', fill: rgba(C.ink, .7) });
  D.gline(g, [[CX - 330, 1480], [CX + 330, 1480]], { w: 3 }); D.gline(g, [[CX - 300, 1492], [CX + 300, 1492]], { w: 1.2 });
  const rimY = 860, R = 290, full = .84;
  const pm = pourMix(t), lvl = pm.lvl * full;
  const lift = ss(seg(t, 3.4, 4.0));
  // the pour stream, from above into the bowl
  POUR.forEach(([a, b], i) => {
    if (t < a - .05 || t > b + .1) return;
    const top = 480, bot = coupeLevelY(rimY, R, Math.max(lvl, .05)) - 4;
    const w = 13 * ss(seg(t, a - .05, a + .08)) * (1 - ss(seg(t, b - .06, b + .1)));
    const y0 = top + (bot - top) * ss(seg(t, b - .05, b + .1));
    const c = POUR_COL[i];
    g.save(); const gr = g.createLinearGradient(0, y0, 0, bot);
    gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(.25, rgba(c, .95)); gr.addColorStop(1, rgba(c, .95));
    g.fillStyle = gr; g.fillRect(CX - 40 - w / 2, y0, w, bot - y0); g.restore();
    D.glow(g, CX - 40, bot, 80, c, .25);
  });
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  g.save(); g.globalAlpha *= lerp(.55, 1, pm.a);
  coupe(g, CX, rimY, R, { color: pm.col, level: lvl, zest: false, bubbles: 0, t });
  g.restore();
  // the garnish lands on the drink: half a passion fruit, then the champagne shot slides in
  const gd = t < GARN - .25 ? null : (t < GARN ? -620 * (1 - ei(seg(t, GARN - .25, GARN))) : -14 * Math.sin(seg(t, GARN, GARN + .4) * Math.PI));
  if (gd !== null) passionHalf(g, CX + 60, coupeLevelY(rimY, R, lvl) + 6 + gd, 78, { rot: -.08 });
  g.restore();
  if (gd !== null && t > GARN && t < GARN + .35) D.sparkle(g, CX + 150, coupeLevelY(rimY, R, lvl) - 30, 30 * Math.sin(seg(t, GARN, GARN + .35) * Math.PI));
  const sx = lerp(W + 120, CX + 360, eo(seg(t, SHOT_IN - .1, SHOT_IN + .35)));
  if (t > SHOT_IN - .1) shotGlass(g, sx, 1468, 118, 160, { level: .8, t });
  // the graduation: four bulbs that light one per pour (counted light), gone before the shot comes in
  const ga = lift * (1 - ss(seg(t, GARN - .6, GARN - .2)));
  ML.forEach((ml, i) => {
    const y = 1180 - i * 92, s = POUR[i][0], on = t >= s ? (t < s + .18 ? 1.6 - (t - s) / .18 * .6 : 1) : 0, x = CX + 330;
    D.gline(g, [[x - 28, y], [x - 10, y]], { w: 1.6, alpha: ga });
    g.save(); g.globalAlpha *= ga;
    if (on > 0) D.glow(g, x + 10, y, 46, C.bulb, .45 * Math.min(1, on));
    g.beginPath(); g.arc(x + 10, y, 11, 0, TAU); g.fillStyle = on > 0 ? mix(C.bulb, '#ffffff', clamp(on - 1, 0, .6)) : '#2a1a12'; g.fill();
    g.strokeStyle = C.gold2; g.lineWidth = 2; g.stroke(); g.restore();
    T.goldText(g, ml, x + 64, y + 13, { size: 36, font: 'Italiana', alpha: ga * (on > 0 ? 1 : .45), shadow: false });
  });
  T.goldText(g, 'ml', CX + 394, 1240, { size: 26, font: 'Josefin', weight: 600, alpha: ga * .7, shadow: false });
  g.restore();
  T.titleBar(g, NAME, CX, 300, { p: seg(t, TITLE, TITLE + 1.2), size: 96, track: 2, sheen: lerp(-.2, 1.2, seg(t, 13.4, 14.2)), wings: false, pad: 64 });
}

// ---------- 3 · London 2002, the Townhouse ----------
function londres(g, base, a) {
  if (a <= 0) return;
  const back = '#3A1426', front = '#2A0E1C';
  const draw = (pts, col) => { D.airbrush(g, pts, { base: col, dir: -2.3, rim: 1.4, alpha: a }); D.gline(g, pts, { w: 1, alpha: .5 * a }); };
  // a gothic clock tower with a spire (generic)
  const tx = CX - 270;
  draw([[tx - 60, base], [tx - 60, base - 420], [tx - 74, base - 420], [tx - 74, base - 560], [tx + 74, base - 560], [tx + 74, base - 420], [tx + 60, base - 420], [tx + 60, base]], back);
  draw([[tx - 74, base - 560], [tx - 50, base - 610], [tx, base - 760], [tx + 50, base - 610], [tx + 74, base - 560]], back);
  g.save(); g.globalAlpha *= a; T.clockFace(g, tx, base - 490, 50, { h: 10, m: 10, roman: false, sheen: .3 }); g.restore();
  // a dome on a colonnade (generic)
  const dx = CX + 260, dr = 150, drumY = base - 240;
  const dome = [[dx - dr - 30, base], [dx - dr - 30, drumY + 40], [dx - dr, drumY + 40], [dx - dr, drumY]];
  for (let i = 0; i <= 24; i++) { const k = i / 24, ang = Math.PI * k; dome.push([dx - Math.cos(ang) * dr, drumY - Math.sin(ang) * dr * 1.05]); }
  dome.push([dx + dr, drumY], [dx + dr, drumY + 40], [dx + dr + 30, drumY + 40], [dx + dr + 30, base]);
  draw(dome, back);
  for (let i = 0; i < 7; i++) D.gline(g, [[dx - dr + 20 + i * (2 * dr - 40) / 6, drumY + 40], [dx - dr + 20 + i * (2 * dr - 40) / 6, base - 40]], { w: 1.2, alpha: .5 * a });
  draw([[dx - 14, drumY - dr * 1.05], [dx - 14, drumY - dr * 1.05 - 50], [dx, drumY - dr * 1.05 - 74], [dx + 14, drumY - dr * 1.05 - 50], [dx + 14, drumY - dr * 1.05]], back);
  // terraced houses with chimney stacks in front
  let x = -20, i = 0;
  while (x < W + 20) {
    const w = 110 + 70 * D.hash(i * 7.3 + 2), h = 150 + 90 * D.hash(i * 3.1 + 2);
    const pts = [[x, base + 40], [x, base + 40 - h], [x + w * .2, base + 40 - h], [x + w * .2, base + 40 - h - 40], [x + w * .32, base + 40 - h - 40], [x + w * .32, base + 40 - h], [x + w, base + 40 - h], [x + w, base + 40]];
    draw(pts, front);
    for (let k = 0; k < 4; k++) if (D.hash(i * 11 + k) > .4) { g.save(); g.globalAlpha *= a * .85; g.fillStyle = C.bulb; g.fillRect(x + w * (.15 + .2 * k), base + 40 - h * (D.hash(i + k) > .5 ? .7 : .4), 8, 14); g.restore(); }
    x += w + 3; i++;
  }
}
let LSIGN = null;
function london(g, t) {
  bg(g);
  D.sunburst(g, CX, 1080, { rays: 60, r0: 0, r1: 1700, mode: 'wedges', colorA: rgba(C.emerald, .10) });
  const sky = g.createLinearGradient(0, 600, 0, 1180); sky.addColorStop(0, rgba(C.emeraldD, 0)); sky.addColorStop(1, rgba(C.emeraldD, .5)); g.fillStyle = sky; g.fillRect(0, 600, W, 600);
  londres(g, 1180, ss(seg(t, DOORS_A[1], DOORS_A[1] + 1)));
  LSIGN = LSIGN || B.buildSign('LONDON', { size: 220, spacing: 19 });
  const s = 860 / LSIGN.w;
  B.drawSign(g, LSIGN, CX - LSIGN.w * s / 2, 200, s, { lit: B.litSequence(t, LON_T, { chaseFrom: 18.2, chaseSpeed: 12 }) });
  const bp = seg(t, Y2002 - .3, Y2002 + .45);
  if (bp > 0) T.yearBadge(g, '2002', CX, 620, 92, { p: bp });
  D.gline(g, [[60, 1490], [W - 60, 1490]], { w: 3 }); D.gline(g, [[90, 1504], [W - 90, 1504]], { w: 1.2 });
  D.fishScale(g, 60, 1510, W - 120, 220, 26, { stroke: rgba(C.gold1, .25), fillA: C.panelB, fillB: C.panelA });
  T.titleBar(g, 'Townhouse', CX, 1350, { p: seg(t, 17.8, 18.7), size: 80, track: 2, sub: 'LONDRES', subSize: 24, sheen: .45, wings: false, pad: 56 });
}
function barman(g, t) {
  stage(g);
  T.titleBar(g, 'Douglas Ankrah', CX, 320, { p: seg(t, CUT_B, CUT_B + 1.1), size: 88, track: 2, sub: 'LE BARMAN · LONDRES 2002', subSize: 24, sheen: .45, wings: false, pad: 60 });
  // his cocktail
  const gx = 290, rimY = 840, R = 165, lift = ss(seg(t, CUT_B, CUT_B + .6));
  D.gline(g, [[gx - 210, 1210], [gx + 210, 1210]], { w: 3, alpha: lift });
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  coupe(g, gx, rimY, R, { color: PM, level: .84, zest: false, bubbles: 4, t });
  passionHalf(g, gx + 30, coupeLevelY(rimY, R, .84) + 4, 46, { rot: -.08 });
  g.restore();
  // the card: SEXY, FRUITÉ, GOURMAND, then the name: Maverick Martini → P*rnstar Martini
  const ca = ss(seg(t, BARMAN, BARMAN + .5)), cx = 770, top = 640;
  if (ca <= 0) return;
  g.save(); g.globalAlpha *= ca;
  const card = D.rectPts(cx - 250, top, 500, 600); g.fillStyle = rgba(C.panelB, .85); g.fill(D.toPath(card, true));
  D.gline(g, card, { w: 2.2 }); D.gline(g, D.rectPts(cx - 236, top + 14, 472, 572), { w: 1 });
  D.fan(g, cx, top, 30, { a0: Math.PI, a1: TAU, ribs: 7, fill: C.gold1, ring: .3 });
  g.restore();
  const sw = ss(seg(t, SWAP, SWAP + .45)), ma = ss(seg(t, MAV - .1, MAV + .3)) * (1 - sw);
  if (t < MAV) plainText(g, '· · ·', cx, 770, { size: 40, font: 'Italiana', color: C.gold1, alpha: ca * .6, shadow: false });
  goldWord(g, 'Maverick Martini', cx, 770, 52, ma);
  strike(g, cx - 200, 752, cx + 200, 752, eo(seg(t, PROVOC - .05, PROVOC + .3)) * (1 - sw), 4);
  goldWord(g, NAME, cx, 770, 52, sw);
  if (sw > 0 && sw < 1) D.glow(g, cx, 750, 220, C.glowCol, .3 * Math.sin(sw * Math.PI));
  D.gline(g, [[cx - 150, 810], [cx + 150, 810]], { w: 1.6, alpha: ca });
  ['SEXY', 'FRUITÉ', 'GOURMAND'].forEach((row, i) => {
    const ra = ss(seg(t, ROWS[i] - .1, ROWS[i] + .25));
    if (t >= ROWS[i]) D.glow(g, cx, 900 + i * 90 - 12, 140, C.glowCol, .25 * flash(t, ROWS[i], .7));
    plainText(g, row, cx, 912 + i * 90, { size: 38, font: 'Josefin', weight: 600, color: C.ivory, track: 6, alpha: ca * lerp(.0, 1, ra) });
  });
  const cp = ss(seg(t, 26.75, 27.1)) * (1 - ss(seg(t, SWAP + .1, SWAP + .4)));
  plainText(g, 'UN CLUB DU CAP', cx, 1180, { size: 30, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: cp });
}
function londonAct(g, t) {
  const x = ss(seg(t, CUT_B - .2, CUT_B + .4));
  if (x < 1) london(g, t);
  if (x > 0) { const [c, h] = layer('barman'); barman(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); }
}

// ---------- 4 · the original ritual ----------
function ritual(g, t) {
  stage(g, { tint: '#E59A12', a: .07 });
  T.titleBar(g, 'Le rituel', CX, 300, { p: seg(t, RIT - .3, RIT + 1.0), size: 100, track: 2, sub: 'L’IDÉE D’ORIGINE', subSize: 28, sheen: .45, wings: false, pad: 64 });
  const inA = ss(seg(t, DOORS_B[1] + .1, DOORS_B[1] + .7));
  const X = [220, 540, 860];
  D.gline(g, [[80, 1150], [W - 80, 1150]], { w: 3, alpha: inA }); D.gline(g, [[110, 1162], [W - 110, 1162]], { w: 1.2, alpha: inA });
  RIT_T.forEach((s, i) => {
    const on = t >= s, k = on ? back(seg(t, s - .05, s + .35), 1.6) : 0, al = inA * (on ? 1 : .28);
    const x = X[i], f = flash(t, s, .7);
    g.save(); g.globalAlpha *= al;
    if (on) D.glow(g, x, 1000, 200, C.glowCol, .1 + .25 * f);
    const sc = 1 + .08 * Math.sin(Math.PI * clamp(k)) * (1 - clamp(seg(t, s + .3, s + .6)));
    g.translate(x, 1100); g.scale(sc, sc); g.translate(-x, -1100);
    if (i === 0) passionHalf(g, x, 1040, 120, { rot: -.12 });
    if (i === 1) shotGlass(g, x, 1140, 130, 190, { level: .82, t });
    if (i === 2) { coupe(g, x, 870, 130, { color: PM, level: .84, zest: false, bubbles: 3, t }); passionHalf(g, x + 22, coupeLevelY(870, 130, .84) + 3, 36, { rot: -.08 }); }
    g.restore();
    if (on && t < s + .4) D.sparkle(g, x + 90, 900, 26 * Math.sin(seg(t, s, s + .4) * Math.PI));
    T.floorMedallion(g, String(i + 1), x, 1290, 42, { alpha: al, lit: f + (on ? .25 : 0) });
    plainText(g, RIT_LBL[i], x, 1410, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: inA * ss(seg(t, s, s + .3)) });
  });
}

// ---------- 5 · category: not a real Martini; short drink ----------
function category(g, t) {
  stage(g);
  const inA = ss(seg(t, SC[0] + .1, SC[0] + .7)), mOut = 1 - ss(seg(t, CATEG - .45, CATEG - .05));
  if (mOut > 0) {
    g.save(); g.globalAlpha *= inA * mOut;
    martiniGlass(g, CX, 760, 270, { level: .72 });
    strike(g, CX - 310, 700, CX + 310, 1300, eo(seg(t, FAKE, FAKE + .35)), 9);
    plainText(g, 'PAS UN VRAI MARTINI', CX, 1440, { size: 40, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, 39.6, 39.9)) });
    goldWord(g, 'Martini', CX, 300, 96, ss(seg(t, SC[0] + .3, SC[0] + .9)) * (1 - ss(seg(t, FAKE + .2, FAKE + .6)) * .55));
    g.restore();
  }
  const cy = 1010, r = 370, dA = ss(seg(t, CATEG - .3, CATEG + .3));
  if (dA > 0) {
    g.save(); g.globalAlpha *= dA; g.translate(0, (1 - dA) * 40);
    const v = .45 * back(seg(t, NINETY - .5, NINETY + .3), 1.6);
    const lim = t > LIMIT ? 1 : 0, lf = flash(t, LIMIT, .7);
    T.dial(g, CX, cy, r, v, { labels: ['0', '5', '10', '15', '20'], lit: flash(t, NINETY, .4) });
    const up = [[CX, cy - r * 1.18], [CX, cy - r * 1.42]];
    if (lim) D.glow(g, CX, cy - r * 1.3, 120, '#ff6a6a', .25 + .4 * lf);
    D.gline(g, up, { w: 5, color: lim ? mix('#E8566B', '#ffffff', lf * .5) : rgba(C.gold1, .5) });
    const la = ss(seg(t, 43.3, 43.6));
    if (la > 0) T.goldText(g, '10 cl', CX + 118, cy - r * 1.27, { size: 40, font: 'Josefin', weight: 600, alpha: la, shadow: false });
    plainText(g, 'CENTILITRES', CX, cy + 92, { size: 26, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: .8, shadow: false });
    g.restore();
    const dp = back(seg(t, NINETY - .02, NINETY + .4));
    if (dp > 0) {
      g.save(); g.globalAlpha *= clamp(dp); g.translate(CX, 1330); g.scale(dp, dp); g.translate(-CX, -1330);
      T.decoDigits(g, '90', CX - 50, 1330, 110);
      T.goldText(g, 'ml', CX + 95, 1330, { size: 54, font: 'Josefin', weight: 600, shadow: false });
      g.restore();
    }
    chapter(g, t, 'Short drink', 'CATÉGORIE', CATEG - .2);
  }
}

// ---------- 6 · type: all day ----------
function type(g, t) {
  stage(g, { tint: C.emerald, a: .1 });
  const cy = 950, r = 285, inA = ss(seg(t, SC[1] + .1, SC[1] + .7));
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 48, r0: r * 1.25, r1: r * 1.25 + 260 * eo(seg(t, SC[1] + .1, SC[1] + 1.1)), mode: 'lines', w: 1.4, alpha: .5 });
  const k = eio(seg(t, SPIN[0], SPIN[1]));
  T.clockFace(g, CX, cy, r, { h: lerp(10, 22, k), m: (lerp(10, 730, k)) % 60, roman: true, lit: flash(t, SPIN[1], .8) });
  g.restore();
  goldWord(g, 'Fruité', CX, 1420, 96, ss(seg(t, FRUIT - .05, FRUIT + .35)));
  plainText(g, 'À TOUTE HEURE', CX, 1488, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 10, alpha: ss(seg(t, FRUIT + .1, FRUIT + .45)) });
  chapter(g, t, 'All day', 'TYPE', SC[1] + .3);
}

// ---------- 7 · glassware: the coupe ----------
function glassware(g, t) {
  stage(g);
  const rimY = 820, R = 260, lift = ss(seg(t, SC[2] + .1, SC[2] + .7));
  const bottom = rimY + R * .62, footY = bottom + R * 1.22;
  D.gline(g, [[CX - 360, footY + 30], [CX + 360, footY + 30]], { w: 3, alpha: lift }); D.gline(g, [[CX - 330, footY + 42], [CX + 330, footY + 42]], { w: 1.2, alpha: lift });
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  coupe(g, CX, rimY, R, { color: '#EFE6CF', level: 0, zest: false });
  g.restore();
  const hb = eo(seg(t, PIED - .1, PIED + .4)), wb = eo(seg(t, EVASE - .1, EVASE + .4));
  bracket(g, [CX - 120, footY], [CX - 120, bottom], hb);
  plainText(g, 'À PIED', CX - 145, (footY + bottom) / 2 + 12, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: ss(seg(t, PIED, PIED + .3)), align: 'right' });
  bracket(g, [CX - R, rimY - 70], [CX + R, rimY - 70], wb, 16, false);
  plainText(g, 'ÉVASÉE', CX, rimY - 98, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: ss(seg(t, EVASE, EVASE + .3)) });
  goldWord(g, '15 – 20 cl', CX + 270, (footY + bottom) / 2 + 20, 64, ss(seg(t, 53.8, 54.2)));
  // served without ice: a cube, struck
  const ia = ss(seg(t, NOICE - .35, NOICE - .05));
  if (ia > 0) {
    iceCube(g, CX, 1440, 90, .15, '#CFE6F0', ia);
    strike(g, CX - 80, 1380, CX + 80, 1500, eo(seg(t, NOICE, NOICE + .25)), 6);
    plainText(g, 'SANS GLACE', CX, 1556, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, NOICE, NOICE + .3)) });
  }
  chapter(g, t, 'Coupe', 'VERRERIE', SC[2] + .35);
}

// ---------- 8 · technique: the shaker, six steps ----------
const CG = { x: 300, rimY: 880, R: 170 };                 // the coupe
const BT = { x: 690, base: 1200, wt: 230, wb: 168, h: 380 }; // the big tin
const SM = { x: 905, base: 1200, wt: 176, wb: 134, h: 250 }; // the small tin
function technique(g, t) {
  stage(g);
  const lift = ss(seg(t, SC[3] + .1, SC[3] + .8));
  const footY = CG.rimY + CG.R * .62 + CG.R * 1.22;
  D.gline(g, [[110, BT.base + 26], [W - 110, BT.base + 26]], { w: 3, alpha: lift }); D.gline(g, [[140, BT.base + 38], [W - 140, BT.base + 38]], { w: 1.2, alpha: lift });
  // --- the shaker ---
  const small = Math.min(1, POUR2.reduce((s, [a, b]) => s + ss(seg(t, a, b)) / 4, 0));
  const join = eio(seg(t, JOIN, JOIN + .3));                           // small tin flips onto the big one
  const sh = t >= SHAKE[0] && t < SHAKE[1] ? Math.sin(TAU * 7 * (t - SHAKE[0])) * (1 - .3 * seg(t, SHAKE[0], SHAKE[1])) : 0;
  const lift2 = eio(seg(t, SHAKE[1] - .02, SHAKE[1] + .14));          // the small tin comes off
  const tip = eio(seg(t, PASS[0] - .14, PASS[0] + .14)) * (1 - eio(seg(t, PASS[1], PASS[1] + .4)));   // the big tin tips over the coupe
  const back2 = ss(seg(t, PASS[1] + .3, PASS[1] + .8));               // the small tin comes back, empty
  const drain = Math.sin(Math.PI * seg(t, DRAIN - .05, DRAIN + .6));
  // ice dropping into the big tin (behind its front)
  if (t >= ICE_T - .05 && t < JOIN) {
    [[-.22, 0], [.18, .05], [0, .1], [-.05, -.06]].forEach(([dx, dd], i) => {
      const k = ei(seg(t, ICE_T - .05 + dd, ICE_T + .2 + dd)), y = lerp(500, BT.base - BT.h + 18, k);
      if (k > 0) iceCube(g, BT.x + dx * BT.wt, y, 52, .3 * i, '#CFE6F0', lift);
    });
  }
  g.save(); g.globalAlpha *= lift;
  {
    const bx = lerp(BT.x, CG.x + 210, tip), by = lerp(BT.base, CG.rimY - 70, tip), rot = -2.05 * tip + .32 * drain + .18 * sh;
    const shx = 14 * sh;
    tin(g, bx + shx, by, BT.wt, BT.wb, BT.h, { rot, fill: t > JOIN && t < PASS[1] ? 1 : 0, alpha: 1 });
    if (drain > 0) {   // a thin line of melt water
      const lipX = bx + Math.sin(.32 * drain) * BT.h + BT.wt / 2 * Math.cos(.32 * drain), lipY = by - Math.cos(.32 * drain) * BT.h;
      D.gline(g, [[lipX, lipY], [lipX + 10, lipY + 220 * drain]], { w: 3, color: rgba('#CFE6F0', .7 * drain) });
    }
    // small tin: in place with its pours → flips on top of the big tin → shaken with it → off → back empty
    if (t < JOIN) tin(g, SM.x, SM.base, SM.wt, SM.wb, SM.h, { fill: small });
    else if (t < SHAKE[1] + .2) {
      const topY = BT.base - BT.h + 36;
      const x = lerp(SM.x, BT.x, join), y = lerp(SM.base, topY - SM.h, join) - Math.sin(Math.PI * join) * 160;
      const ang = Math.PI * join;
      // inverted small tin sits mouth-down in the big tin's mouth
      g.save(); g.translate(BT.x + shx, BT.base); g.rotate(.18 * sh); g.translate(-BT.x, -BT.base);
      const lx = x, ly = y - lift2 * 320;
      g.globalAlpha *= 1 - lift2;
      g.translate(lx, ly); g.rotate(ang); g.translate(-lx, -ly);
      tin(g, lx, ly, SM.wt, SM.wb, SM.h, { fill: 0 });
      g.restore();
    } else tin(g, SM.x, SM.base, SM.wt, SM.wb, SM.h, { fill: 0, alpha: back2 });
  }
  g.restore();
  // --- the coupe: ice in, ice out, then the drink ---
  const lvl = .84 * ss(seg(t, PASS[0] + .05, PASS[1]));
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  coupe(g, CG.x, CG.rimY, CG.R, { color: lvl > 0 ? PM : '#CFE6F0', level: lvl, zest: false, bubbles: 0, t });
  // garnish: half a passion fruit on the drink, then the champagne shot beside it
  const gd = t < GARN2 - .25 ? null : (t < GARN2 ? -600 * (1 - ei(seg(t, GARN2 - .25, GARN2))) : -12 * Math.sin(seg(t, GARN2, GARN2 + .4) * Math.PI));
  if (gd !== null) passionHalf(g, CG.x + 30, coupeLevelY(CG.rimY, CG.R, lvl) + 4 + gd, 50, { rot: -.08 });
  g.restore();
  if (t >= ICE_C - .05 && t < ICE_OUT + .6) {
    const out = ei(seg(t, ICE_OUT, ICE_OUT + .45));
    [[-.4, .25, 64], [.05, .3, 60], [.42, .22, 56]].forEach(([dx, dy, s], i) => {
      const k = ei(seg(t, ICE_C - .05 + i * .05, ICE_C + .2 + i * .05));
      const x = CG.x + dx * CG.R - out * (180 + 60 * i), y = lerp(480, CG.rimY + dy * CG.R, k) - out * (420 + 50 * i);
      if (k > 0) iceCube(g, x, y, s, .25 * i + out * 3, '#CFE6F0', lift * (1 - out));
    });
  }
  const sx = lerp(-140, CG.x + 230, eo(seg(t, SHOT2 - .1, SHOT2 + .35)));
  if (t > SHOT2 - .1) shotGlass(g, sx, BT.base, 96, 136, { level: .8, t });
  // the pours into the small tin, and the pass into the coupe
  POUR2.forEach(([a, b], i) => {
    if (t < a - .05 || t > b + .1) return;
    const top = 560, bot = SM.base - SM.h, c = POUR_COL[i];
    const w = 11 * ss(seg(t, a - .04, a + .05)) * (1 - ss(seg(t, b - .05, b + .08)));
    const y0 = top + (bot - top) * ss(seg(t, b - .04, b + .08));
    g.save(); const gr = g.createLinearGradient(0, y0, 0, bot); gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(.25, rgba(c, .95)); gr.addColorStop(1, rgba(c, .95));
    g.fillStyle = gr; g.fillRect(SM.x - 20 - w / 2, y0, w, bot - y0); g.restore();
  });
  if (t > PASS[0] - .02 && t < PASS[1] + .1) {
    const bot = coupeLevelY(CG.rimY, CG.R, Math.max(lvl, .05)), w = 10 * ss(seg(t, PASS[0], PASS[0] + .08)) * (1 - ss(seg(t, PASS[1] - .08, PASS[1] + .05)));
    const x0 = CG.x + 30;
    g.save(); g.fillStyle = rgba(PM, .95); g.fillRect(x0 - w / 2, CG.rimY - 150, w, bot - CG.rimY + 150); g.restore();
    D.glow(g, x0, bot, 70, PM, .3);
  }
  // step 1, "on mire la coupe": a light passes across the crystal
  const m = seg(t, STEP[0] - .05, STEP[0] + .7);
  if (m > 0 && m < 1) { D.glow(g, lerp(CG.x - 180, CG.x + 180, ss(m)), CG.rimY + 40, 120, '#fff6e0', .3 * Math.sin(m * Math.PI)); D.sparkle(g, lerp(CG.x - 150, CG.x + 150, ss(m)), CG.rimY - 10, 24 * Math.sin(m * Math.PI)); }
  if (t > SHAKE[0] && t < SHAKE[1]) D.speedLines(g, BT.x + 170, BT.base - BT.h * .6, 0, { n: 4, len: 90, spread: 40, alpha: .6 });
  if (gd !== null && t > GARN2 && t < GARN2 + .35) D.sparkle(g, CG.x + 110, CG.rimY - 20, 28 * Math.sin(seg(t, GARN2, GARN2 + .35) * Math.PI));
  // six medallions, one per step
  let cur = -1;
  STEP.forEach((s, i) => {
    const on = t >= s; if (on) cur = i;
    T.floorMedallion(g, String(i + 1), CX + (i - 2.5) * 162, 1400, 46, { alpha: lift * (on ? 1 : .32), lit: flash(t, s, .6) + (on ? .25 : 0) });
  });
  if (cur >= 0) plainText(g, STEP_LBL[cur], CX, 1500, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, STEP[cur], STEP[cur] + .25)) });
  chapter(g, t, 'Le shaker', 'TECHNIQUE', SC[3] + .35);
}

// ---------- 9 · balance: 30 / 20 / 30 / 10 ----------
function balance(g, t) {
  stage(g);
  const cy = 930, R = 255, b = ss(seg(t, BLEND[0], BLEND[1])), rot = .9 * ss(seg(t, BLEND[0], 85.5));
  const inA = ss(seg(t, SC[4] + .1, SC[4] + .7));
  const COL = ['#E9DDBF', '#F2B33A', '#E2901E', '#C58A4E'];
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 60, r0: R * 1.08, r1: R * 1.08 + 200 * eo(seg(t, SC[4] + .2, SC[4] + 1.2)), mode: 'lines', w: 1.3, alpha: .45 });
  D.gline(g, D.arcPts(CX, cy, R + 14, 0, TAU, 96), { w: 2.2 });
  let acc = 0;
  for (let i = 0; i < 4; i++) {
    const span = FRAC[i] * TAU, a0 = -Math.PI / 2 + acc + rot; acc += span;
    const p = eio(seg(t, WEDGE[i] - .05, WEDGE[i] + .35)); if (p <= 0) continue;
    const a1 = a0 + span * p, am = a0 + span / 2;
    const ri = ROLE_W.indexOf(i), rt = ri >= 0 ? ROLE[ri] : null;
    const pop = rt ? 22 * Math.sin(Math.PI * seg(t, rt, rt + .7)) * (1 - b) : 0;
    const ox = Math.cos(am) * pop, oy = Math.sin(am) * pop;
    const pts = [[CX + ox, cy + oy], ...D.arcPts(CX + ox, cy + oy, R, a0, a1, 40), [CX + ox, cy + oy]];
    const c = mix(COL[i], PM, b);
    g.save(); g.globalAlpha *= i === 0 ? lerp(.7, .93, b) : .93;
    const gr = g.createRadialGradient(CX - R * .2, cy - R * .3, 0, CX, cy, R * 1.1);
    gr.addColorStop(0, mix(c, '#FFF1C8', .35)); gr.addColorStop(1, mix(c, '#000000', .45));
    g.fillStyle = gr; g.fill(D.toPath(pts, true)); g.restore();
    D.gline(g, pts, { w: 2.2, alpha: 1 - b * .75, closed: true });
    if (rt && t >= rt && b < 1) D.glow(g, CX + Math.cos(am) * R * .6, cy + Math.sin(am) * R * .6, 160, C.glowCol, .25 * flash(t, rt, .8) * (1 - b));
    const ia = ss(seg(t, WEDGE[i] + .2, WEDGE[i] + .5)) * (1 - b);
    plainText(g, ING[i], CX + ox + Math.cos(am) * R * .62, cy + oy + Math.sin(am) * R * .62 + 11, { size: i === 3 ? 26 : 30, font: 'Josefin', weight: 600, color: i === 0 ? '#3A1426' : C.ivory, track: 3, alpha: ia, shadow: i !== 0 });
    if (rt) {
      const ra = ss(seg(t, rt - .05, rt + .3)) * (1 - ss(seg(t, BLEND[1], BLEND[1] + .3)));
      const dx = Math.cos(am), side = Math.abs(dx) > .3, rr = side ? R + 28 : R + 70;
      goldWord(g, ROLE_LBL[ri], CX + dx * rr, cy + Math.sin(am) * rr + 18 - (side ? 50 : 0), 42, ra, 'Italiana', dx > .3 ? 'left' : dx < -.3 ? 'right' : 'center');
    }
  }
  g.restore();
  const tp = back(seg(t, TAV - .25, TAV + .2));
  if (tp > 0) T.floorMedallion(g, '18%', CX, cy, 130 * clamp(tp, 0, 1.2), { sub: 'ALCOOL', lit: flash(t, TAV, .9) + .3 });
  ['Acidulé', 'Fruité', 'Gourmand'].forEach((w, i) => goldWord(g, w, CX + (i - 1) * 285, 1440, 54, ss(seg(t, TASTE[i] - .05, TASTE[i] + .3))));
  [-142, 142].forEach((dx, i) => { const a = ss(seg(t, TASTE[i + 1] - .05, TASTE[i + 1] + .3)); if (a > 0) D.sparkle(g, CX + dx, 1422, 8, { glow: .3, alpha: a }); });
  chapter(g, t, 'Équilibre', 'PASSION · VANILLE · VODKA', SC[4] + .3);
}

// ---------- the film ----------
const ACT2 = [category, type, glassware, technique, balance];
export function renderFilm(g, t) {
  if (t < 3.05) ident(g, t, seg(t, .1, 2.9));
  else if (t < 3.75) { pours(g, t); const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, seg(t, 3.05, 3.75)); }
  else if (t < DOORS_A[1]) { pours(g, t); doorLeaves(g, seg(t, DOORS_A[0], DOORS_A[1] - .02)); }
  else if (t < DOORS_B[1]) { londonAct(g, t); doorLeaves(g, Math.max(1 - seg(t, DOORS_A[1], DOORS_A[1] + .45), seg(t, DOORS_B[0], DOORS_B[1] - .02))); }
  else if (t < SC[0]) { ritual(g, t); doorLeaves(g, Math.max(1 - seg(t, DOORS_B[1], DOORS_B[1] + .45), seg(t, SC[0] - .35, SC[0] - .05))); }
  else if (t < CLOSE[0]) {
    let i = 0; while (i < 4 && t >= SC[i + 1]) i++;
    ACT2[i](g, t);
    const open = 1 - seg(t, SC[i] + .05, SC[i] + .5);
    const shut = i < 4 ? seg(t, SC[i + 1] - .35, SC[i + 1] - .05) : 0;
    doorLeaves(g, Math.max(open, shut));
  }
  else if (t < CLOSE[1]) { balance(g, t); const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, 1 - seg(t, CLOSE[0], CLOSE[1])); }
  else {
    ident(g, t, 1, { wordHit: t > WORD ? 1 - seg(t, WORD, WORD + .9) : 0, tagHit: t > TAG ? 1 - seg(t, TAG, TAG + .9) : 0, outro: ss(seg(t, OUTRO[0], OUTRO[1])) });
    const out = ss(seg(t, OUT[0], OUT[1]));
    if (out > 0) { g.save(); g.globalAlpha = out * .96; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.restore(); D.glow(g, CX, 870, 220 * (1 - out * .6), K.coupe, .5 * out * (1 - seg(t, OUT[1] - .2, OUT[1] + .25))); }
  }
  for (const [a, b, txt] of SUBS) {
    if (t < a - .05 || t > b + .25) continue;
    T.subtitleCard(g, txt, { cx: CX, cy: 1610, size: 42, maxW: 1020, p: seg(t, a - .05, a + .2), out: seg(t, b, b + .25) });
  }
}

// on-screen text for readcheck (subtitles are checked from the .srt)
export function texts(t) {
  const o = [], on = (id, text, a, b, box, pass = false) => { if (t >= a && t < b) o.push({ id, text, x0: box[0], y0: box[1], x1: box[2], y1: box[3], pass }); };
  on('word0', 'Knowtail L’ATELIER DU BARMAN', 2.2, 3.05, [200, 1210, 880, 1520], true);
  on('ml', '30 50 80 90 ml', 4.7, GARN - .6, [840, 880, 1020, 1260]);
  on('title1', NAME, TITLE + 1.0, DOORS_A[0], [140, 230, 940, 370]);
  on('london', 'LONDON', 17.6, CUT_B - .2, [100, 200, 980, 460]);
  on('y2002', '2002', Y2002 + .3, CUT_B - .2, [440, 520, 640, 720]);
  on('town', 'Townhouse', 18.5, CUT_B - .2, [300, 1270, 780, 1430]);
  on('douglas', 'Douglas Ankrah LE BARMAN · LONDRES 2002', CUT_B + 1.0, DOORS_B[0], [160, 220, 920, 420]);
  on('rows', 'SEXY FRUITÉ GOURMAND', ROWS[2] + .25, DOORS_B[0], [560, 860, 980, 1110], true);
  on('mav', 'Maverick Martini', MAV + .3, SWAP, [560, 710, 980, 790]);
  on('cap', 'UN CLUB DU CAP', 27.1, SWAP + .3, [560, 1140, 980, 1195]);
  on('swap', NAME, SWAP + .45, DOORS_B[0], [560, 710, 980, 790], true);   // the title already read at 12–16 s
  on('rituel', 'Le rituel L’IDÉE D’ORIGINE', RIT + 1.0, SC[0] - .35, [280, 220, 800, 380]);
  RIT_T.forEach((s, i) => on('rit' + i, RIT_LBL[i], s + .3, SC[0] - .35, [60 + i * 320, 1370, 380 + i * 320, 1420], true));
  on('pasvrai', 'PAS UN VRAI MARTINI', 39.9, CATEG - .45, [200, 1395, 880, 1450], true);   // the subtitle's own words
  on('cat', 'Short drink CATÉGORIE', CATEG + 1.1, SC[1] - .35, [250, 220, 830, 380]);
  on('ml90', '90 ml', NINETY + .3, SC[1] - .35, [380, 1150, 700, 1350]);
  on('cl10', '10 cl', 43.6, SC[1] - .35, [600, 500, 760, 560]);
  on('type', 'All day TYPE', SC[1] + 1.6, SC[2] - .35, [300, 220, 780, 380]);
  on('fruit', 'Fruité', FRUIT + .35, SC[2] - .35, [380, 1330, 700, 1440]);
  on('heure', 'À TOUTE HEURE', FRUIT + .45, SC[2] - .35, [330, 1455, 750, 1500]);
  on('coupe', 'Coupe VERRERIE', SC[2] + 1.65, SC[3] - .35, [330, 220, 750, 380]);
  on('pied', 'À PIED ÉVASÉE', EVASE + .3, SC[3] - .35, [150, 680, 940, 1200], true);
  on('cap2', '15 – 20 cl', 54.2, SC[3] - .35, [660, 1080, 970, 1170]);
  on('noice', 'SANS GLACE', NOICE + .3, SC[3] - .35, [380, 1520, 700, 1565], true);   // the voice's own words
  on('shaker', 'Le shaker TECHNIQUE', SC[3] + 1.65, SC[4] - .35, [280, 220, 800, 380]);
  STEP.forEach((s, i) => on('step' + i, STEP_LBL[i], s + .25, i < 5 ? STEP[i + 1] : SC[4] - .35, [200, 1470, 880, 1510], true));
  on('equil', 'Équilibre PASSION · VANILLE · VODKA', SC[4] + 1.6, CLOSE[0], [200, 220, 880, 380]);
  ROLE.forEach((s, i) => on('role' + i, ING[ROLE_W[i]] + ' ' + ROLE_LBL[i], s + .3, BLEND[1] + .1, [40, 560, 1040, 1380]));
  on('taste', 'Acidulé Fruité Gourmand', TASTE[2] + .3, CLOSE[0], [100, 1380, 980, 1460]);
  on('tav', '18% ALCOOL', TAV + .2, CLOSE[0], [410, 800, 670, 1060]);
  on('word', 'Knowtail L’ATELIER DU BARMAN', CLOSE[1], DUR, [200, 1210, 880, 1520]);
  on('health', 'L’abus d’alcool est dangereux pour la santé, à consommer avec modération.', OUTRO[1], DUR, [200, 1615, 880, 1685], true);
  return o;
}

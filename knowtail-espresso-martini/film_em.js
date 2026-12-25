// Knowtail Deco · « Espresso Martini » (1080×1920, 24 fps, 103 s).
// The voice-over is the full ElevenLabs take (voix/vo-elevenlabs.mp3), cut into 15 lines (voix/L*.wav) placed at
// voix/starts.json. Every beat below sits on a word of those lines (voix/film_words.json, film time).
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import * as B from './engine/bulbs.js';
import { K, ground } from './knowtail.js';
import { coupe } from './glass.js';
const { C, seg, ss, eo, eio, ei, back, lerp, clamp, mix, rgba, TAU } = D;

export const W = 1080, H = 1920, DUR = 103;
const CX = W / 2;
const EM = '#5E351D';                       // the app's coffee brown (#3B2418), lifted so it reads on the dark ground
const VOD = '#E6EEF0', ESP = '#8F5029', LIQ = '#8A4B22', SIR = '#E9C98A', CREMA = '#D8A86C', CREMA_L = '#F0D2A2', AMBER = '#C9803A';

// ---------- subtitles: [first word time, text]; each card ends just before the next, the last of a line just after its speech ----------
const LINES = [
  [11.50, [[3.60, 'Trente millilitres de vodka.'], [5.31, 'Vingt-cinq d’espresso.'], [6.89, 'Dix de liqueur de café.'], [8.67, 'Cinq de sirop de sucre.'], [10.11, 'Et trois grains de café.']]],
  [15.75, [[11.90, 'L’Espresso Martini…'], [13.48, 'le cocktail qui réveille'], [14.86, 'les fins de soirée.']]],
  [24.72, [[16.90, 'Nous sommes à Londres, en 1983,'], [19.35, 'au Soho Brasserie.'], [20.57, 'Derrière le bar : Dick Bradsell.'], [22.67, 'Juste à côté de lui :'], [23.85, 'la machine à café.']]],
  [32.01, [[25.21, 'La légende raconte'], [25.95, 'qu’une jeune mannequin'], [26.87, 'se serait assise au comptoir,'], [28.19, 'et lui aurait demandé :'], [29.75, '« Réveille-moi…'], [30.73, 'puis assomme-moi. »']]],
  [40.21, [[32.61, 'Il aurait alors attrapé la vodka,'], [34.31, 'et un espresso tout juste coulé.'], [36.01, 'Le cocktail s’appelle d’abord'], [37.23, 'Vodka Espresso.'], [38.55, 'Le nom de Martini'], [39.31, 'viendra plus tard.']]],
  [44.09, [[40.90, 'Pourtant, ce n’est pas'], [41.80, 'un vrai Martini :'], [42.88, 'il n’en a que le verre à pied.']]],
  [49.69, [[45.25, 'Sa catégorie : short drink.'], [47.13, 'Soixante-dix millilitres,'], [48.17, 'sous la barre des dix centilitres.']]],
  [54.11, [[50.30, 'Son type : after dinner.'], [51.97, 'À déguster de préférence'], [53.23, 'après le repas.']]],
  [59.83, [[54.91, 'Son verre : la coupe.'], [56.41, 'Un verre à pied évasé,'], [57.65, 'pour les cocktails frappés'], [58.79, 'servis sans glace.']]],
  [68.01, [[60.60, 'Sa technique : le shaker.'], [62.20, 'On mire la coupe,'], [63.38, 'on la remplit de glace,'], [64.30, 'et la grande timbale aussi.'], [65.64, 'Puis on rafraîchit le verre'], [67.02, 'à la cuillère de bar.']]],
  [77.16, [[68.20, 'On verse les ingrédients'], [69.21, 'dans la petite timbale.'], [70.59, 'On retire la glace du verre,'], [72.19, 'on égoutte la grande timbale…'], [73.67, 'puis on frappe,'], [74.73, 'fort et vite,'], [75.69, 'et on passe dans le verre rafraîchi.']]],
  [83.95, [[77.90, 'Le secret, c’est la mousse :'], [79.48, 'elle vient de la crème de l’espresso,'], [80.92, 'frappée avec la glace.'], [82.36, 'On y dépose'], [82.94, 'trois grains de café.']]],
  [90.31, [[85.01, 'Son équilibre :'], [86.03, 'l’amertume du café,'], [87.25, 'la douceur de la liqueur et du sucre,'], [89.23, 'la force de la vodka.']]],
  [95.53, [[90.60, 'Le résultat : un cocktail'], [91.88, 'corsé, complexe et gourmand,'], [94.08, 'à vingt-sept pour cent d’alcool.']]],
];
export const SUBS = LINES.flatMap(([end, cards]) => cards.map(([a, x], i) => [a, +(i < cards.length - 1 ? cards[i + 1][0] - .06 : end + .05).toFixed(2), x]));

// ---------- beats (film time, on the words) ----------
const POUR = [[4.40, 5.10], [5.90, 6.60], [7.40, 8.10], [9.10, 9.70]];   // vodka, espresso, liqueur, sirop
const VOL = [30, 25, 10, 5], ML = ['30', '55', '65', '70'], POUR_COL = [VOD, ESP, LIQ, SIR], STAGE_COL = [VOD, '#6E4326', '#633920', EM], STAGE_A = [.55, .95, 1, 1];
const FOAM0 = [9.75, 10.35], BEAN0 = [10.55, 10.81, 11.15], TITLE = 12.06, WAKE = 14.36;
const DOORS_A = [16.15, 16.45];
const LON_T = [0, 1, 2, 3, 4, 5].map(i => 17.30 + i * .07), Y1983 = 17.97, SOHO = 19.45;
const CUT_B = 20.55, DICK = 21.23, MACH = 22.80, FLOW = [23.93, 24.95];
const CUT_C = 25.10, SIT = 27.31, SUNR = 29.75, MOONR = 31.01;
const CUT_D = 32.45, GRAB = 33.61, CUP = 34.45, FILL = [35.15, 35.95], OLDN = 36.70, NEWN = 38.95;
const SC = [40.75, 45.05, 50.10, 54.75, 60.40, 77.70, 84.80];    // not a Martini | category | type | glassware | technique | foam | balance
const CLOSE = [96.25, 96.75];
const VRAI = 41.96, STEM = 43.50;
const SEVENTY = 47.13, LIMIT = 48.95;
const SPIN = [51.10, 52.60], REPAS = 51.90;
const PIED = 56.81, EVASE = 57.10, NOICE = 59.30;
// technique: one medallion per step of the app's method (the seventh, the beans, is the next scene)
const STEP = [62.48, 64.54, 66.14, 68.31, 70.71, 74.09];
const STEP_LBL = ['MIRER · GLACER', 'GLACER LA TIMBALE', 'RAFRAÎCHIR', 'VERSER', 'RETIRER · ÉGOUTTER', 'FRAPPER · PASSER'];
const ICE_C = 63.56, ICE_T = 64.80, STIR = [66.14, 67.95];
const POUR2 = [[68.31, 68.66], [68.74, 69.09], [69.17, 69.47], [69.55, 69.80]], ICE_OUT = 70.95, DRAIN = 72.30, JOIN = 73.62, SHAKE = [74.09, 75.60], PASS = [75.80, 76.85];
// foam
const MOUSSE = 78.92, CREME = 80.04, GLACE = 81.58, BEAN = [82.94, 83.30, 83.64];
// balance
const WEDGE = [85.30, 85.48, 85.66, 85.84], FRAC = VOL.map(v => v / 70), ING = ['VODKA', 'ESPRESSO', 'LIQUEUR', 'SIROP'];
const ROLE = [86.09, 87.35, 89.33], ROLE_LBL = ['AMERTUME', 'DOUCEUR', 'FORCE'], ROLE_W = [[1], [2, 3], [0]];
const BLEND = [90.65, 91.55], TASTE = [91.88, 92.74, 93.48], TAV = 94.05;
const WORD = 97.40, TAG = 98.52, OUTRO = [98.7, 99.3], OUT = [101.4, 102.5];

export function events() {
  const ev = [], add = (t, type, o = {}) => ev.push({ t, type, ...o });
  add(0, 'jingle'); add(1.15, 'ting'); add(3.05, 'doors_open');
  POUR.forEach(([a, b], i) => { add(a, 'pour', { dur: b - a, i }); add(a + .02, 'bulb', { i, note: ['F5', 'A5', 'C6', 'D6'][i], v: .32 }); });
  add(FOAM0[0], 'fizz', { dur: .8 }); BEAN0.forEach((t, i) => add(t, 'bean', { i })); add(TITLE, 'title'); add(WAKE, 'chime');
  add(DOORS_A[0], 'doors_close'); add(DOORS_A[1], 'doors_open');
  LON_T.forEach((t, i) => add(t, 'bulb', { i, note: ['C5', 'E5', 'G5', 'A5', 'C6', 'E6'][i], v: .42 }));
  add(Y1983 - .3, 'badge'); add(SOHO - .3, 'sheen'); add(CUT_B - .1, 'whoosh2'); add(DICK, 'card'); add(MACH, 'slide');
  add(FLOW[0], 'steam', { dur: 1.1 }); add(FLOW[0], 'pour', { dur: FLOW[1] - FLOW[0], i: 0 });
  add(CUT_C - .1, 'whoosh2'); add(SIT, 'glass_set'); add(28.75, 'card'); add(SUNR, 'swap'); add(MOONR, 'chime');
  add(CUT_D - .1, 'whoosh2'); add(GRAB, 'glass_set'); add(CUP, 'clink'); add(FILL[0], 'pour', { dur: FILL[1] - FILL[0], i: 1 });
  add(OLDN, 'card'); add(38.55, 'strike'); add(NEWN, 'swap');
  SC.forEach((b, i) => { add(b - .35, 'doors_close'); add(b + .05, 'doors_open'); add(b - .4, 'fill', { i }); });
  add(VRAI, 'strike'); add(STEM, 'draw'); add(STEM + .15, 'cap');
  add(SEVENTY, 'bulb', { i: 0, note: 'A5', v: .4 }); add(LIMIT, 'limit');
  add(SPIN[0], 'clock', { dur: SPIN[1] - SPIN[0] }); add(SPIN[1], 'chime');
  add(SC[3] + .1, 'glass_set'); add(PIED, 'draw'); add(EVASE + .05, 'draw'); add(58.03, 'sheen'); add(NOICE, 'strike');
  STEP.forEach((t, i) => add(t, 'bulb', { i, note: ['C5', 'D5', 'F5', 'G5', 'A5', 'C6'][i], v: .42, step: true }));
  add(ICE_C, 'ice_drop'); add(ICE_T, 'ice_drop'); add(STIR[0], 'stir', { dur: STIR[1] - STIR[0] });
  POUR2.forEach(([a, b], i) => add(a, 'pour', { dur: b - a, i }));
  add(ICE_OUT, 'ice_out'); add(DRAIN, 'drain'); add(JOIN + .22, 'join'); add(SHAKE[0], 'shake', { dur: SHAKE[1] - SHAKE[0] }); add(PASS[0], 'pour', { dur: PASS[1] - PASS[0], i: 4 });
  add(MOUSSE - .2, 'fizz', { dur: 1.6 }); add(CREME, 'cap'); add(GLACE, 'ice_drop'); BEAN.forEach((t, i) => add(t, 'bean', { i }));
  WEDGE.forEach((t, i) => add(t, 'wedge', { i }));
  ROLE.forEach((t, i) => add(t, 'bulb', { i, note: ['A5', 'C6', 'E6'][i], v: .38 }));
  add(BLEND[0], 'blend'); add(TAV, 'tav');
  add(CLOSE[0], 'doors_close'); add(CLOSE[1], 'jingle_end'); add(OUT[0], 'lights_out');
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
function tin(g, cx, baseY, wTop, wBot, h, { rot = 0, fill = 0, color = EM, alpha = 1, inverted = false } = {}) {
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

// ---------- props of this film ----------
function bean(g, x, y, s, rot = 0, a = 1) {   // a roasted bean with its S-shaped groove
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.ellipse(s * .06, s * .1, s, s * .68, 0, 0, TAU); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
  g.beginPath(); g.ellipse(0, 0, s, s * .66, 0, 0, TAU);
  const gr = g.createRadialGradient(-s * .35, -s * .3, 0, 0, 0, s * 1.05); gr.addColorStop(0, '#9A5E34'); gr.addColorStop(.5, '#4E2812'); gr.addColorStop(1, '#241007'); g.fillStyle = gr; g.fill();
  g.strokeStyle = rgba(C.gold2, .55); g.lineWidth = Math.max(1, s * .05); g.stroke();
  g.beginPath(); g.moveTo(-s * .92, 0); g.bezierCurveTo(-s * .3, -s * .3, s * .3, s * .3, s * .92, 0); g.strokeStyle = '#160803'; g.lineWidth = s * .14; g.stroke();
  g.restore();
}
// the foam: a hazelnut band under the surface, a pale speckled top; k 0..1 raises it
function foam(g, cx, rimY, R, level, k, t = 0) {
  if (k <= 0 || level <= 0) return;
  const dp = R * .62, ly = rimY + dp * (1 - level), th = R * .13 * k, hw = y => R * .985 * Math.sqrt(Math.max(0, 1 - ((y - rimY) / dp) ** 2)), ry = R * .1;
  g.save(); g.globalAlpha *= clamp(k * 1.6);
  const w0 = hw(ly), y1 = ly + th, w1 = hw(y1), p = [[cx - w0, ly], ...D.arcPts(cx, y1, w1, Math.PI, 0, 40, -ry * w1 / R).map(([x, y]) => [x, y]), [cx + w0, ly]];
  const gr = g.createLinearGradient(cx - w0, 0, cx + w0, 0); gr.addColorStop(0, '#A8713C'); gr.addColorStop(.3, CREMA_L); gr.addColorStop(1, '#8E5A2C');
  g.fillStyle = gr; g.fill(D.toPath(p, true));
  g.beginPath(); g.ellipse(cx, ly, w0, ry * w0 / R, 0, 0, TAU);
  const tg = g.createRadialGradient(cx - w0 * .25, ly, 0, cx, ly, w0); tg.addColorStop(0, '#F8E2BC'); tg.addColorStop(.7, CREMA); tg.addColorStop(1, '#B07B45'); g.fillStyle = tg; g.fill();
  for (let i = 0; i < 70; i++) {
    const an = D.hash(i * 3.1) * TAU, q = Math.sqrt(D.hash(i * 7.3)) * .94, r = R * (.004 + .009 * D.hash(i * 5.7));
    g.beginPath(); g.ellipse(cx + Math.cos(an) * w0 * q, ly + Math.sin(an) * ry * w0 / R * q, r * 1.4, r * .8, 0, 0, TAU); g.fillStyle = D.hash(i) > .5 ? rgba('#FFF4DC', .7) : rgba('#8A5426', .5); g.fill();
  }
  for (let i = 0; i < 36; i++) { const x = cx + (D.hash(i * 2.3) - .5) * 1.7 * w1, r = R * (.005 + .01 * D.hash(i * 4.9)); g.beginPath(); g.arc(x, ly + ry * .6 + th * D.hash(i * 8.1), r, 0, TAU); g.strokeStyle = rgba('#FFF4DC', .45); g.lineWidth = 1; g.stroke(); }
  D.gline(g, D.arcPts(cx, ly, w0, 0, TAU, 60, ry * w0 / R), { w: 1.4, color: '#FFE9C4' });
  g.restore();
}
const beanSpot = [[-.17, .012, .5], [.15, -.022, -.5], [.03, .045, 1.35]];
// the finished drink. foamK, beans (0..3 landed), drop: list of fall offsets for each bean or null
function drink(g, x, rimY, R, o = {}) {
  const { level = .82, foamK = 1, beans = 3, drop = null, color = EM, core = '#B8743C', t = 0 } = o;
  const q = coupe(g, x, rimY, R, { color, core, level, zest: false, bubbles: 0, t });
  foam(g, x, rimY, R, level, foamK, t);
  const ly = rimY + R * .62 * (1 - level);
  beanSpot.forEach(([dx, dy, r], i) => { const d = drop ? drop[i] : (i < beans ? 0 : null); if (d === null || foamK < .5) return; bean(g, x + dx * R, ly + dy * R + d, R * .1, r + d * .01); });
  return q;
}
const fall = (t, T0, h) => T0.map(s => t < s - .22 ? null : t < s ? -h * (1 - ei(seg(t, s - .22, s))) : -R0 * Math.sin(seg(t, s, s + .3) * Math.PI));
const R0 = 9;
function steam(g, x, y, h, t, a = 1) {
  if (a <= 0) return;
  for (let k = 0; k < 3; k++) {
    const pts = []; for (let i = 0; i <= 30; i++) { const f = i / 30; pts.push([x + (k - 1) * 24 + Math.sin(f * 5 + t * 2.4 + k * 1.7) * 13 * f, y - h * f * (k === 1 ? 1 : .78)]); }
    for (let i = 0; i < 30; i++) { g.strokeStyle = rgba('#FFF1DC', a * .5 * Math.sin((i + 1) / 31 * Math.PI)); g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[i + 1]); g.stroke(); }
  }
}
function cup(g, x, base, s, { level = 1, a = 1, t = 0, hot = 1 } = {}) {   // an espresso cup on its saucer
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a;
  g.beginPath(); g.ellipse(x, base - s * .04, s * .95, s * .13, 0, 0, TAU); g.fillStyle = '#D8CBC4'; g.fill(); D.gline(g, D.arcPts(x, base - s * .04, s * .95, 0, TAU, 60, s * .13), { w: 2 });
  D.gline(g, D.arcPts(x + s * .58, base - s * .52, s * .2, -Math.PI * .6, Math.PI * .6, 24), { w: s * .075, color: '#EFE6DF' });
  const top = base - s * .86, pts = []; for (let i = 0; i <= 20; i++) { const f = i / 20; pts.push([x - s * lerp(.56, .27, f ** 2.2), lerp(top, base - s * .06, f)]); } for (let i = 20; i >= 0; i--) { const f = i / 20; pts.push([x + s * lerp(.56, .27, f ** 2.2), lerp(top, base - s * .06, f)]); }
  const gr = g.createLinearGradient(x - s * .56, 0, x + s * .56, 0); gr.addColorStop(0, '#CDBDB5'); gr.addColorStop(.3, '#FFFFFF'); gr.addColorStop(1, '#A8968F'); g.fillStyle = gr; g.fill(D.toPath(pts, true));
  D.gline(g, pts, { w: 1.8 });
  D.gline(g, [[x - s * .52, base - s * .58], [x + s * .52, base - s * .58]], { w: 3, color: K.accent });
  g.beginPath(); g.ellipse(x, top, s * .56, s * .11, 0, 0, TAU); g.fillStyle = '#F7F0EA'; g.fill();
  if (level > 0) { g.beginPath(); g.ellipse(x, top + s * .02, s * .5 * lerp(.7, 1, level), s * .088 * lerp(.7, 1, level), 0, 0, TAU); const cg = g.createRadialGradient(x, top, 0, x, top, s * .5); cg.addColorStop(0, CREMA_L); cg.addColorStop(1, '#8A4E22'); g.fillStyle = cg; g.fill(); }
  D.gline(g, D.arcPts(x, top, s * .56, 0, TAU, 60, s * .11), { w: 2, sheen: .6 });
  g.restore();
  steam(g, x, top - 8, s * 1.0, t, a * hot * level * .9);
}
function chrome(g, x0, x1) { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#5E5A57'); gr.addColorStop(.16, '#EDEAE5'); gr.addColorStop(.32, '#9C9893'); gr.addColorStop(.66, '#D6D2CC'); gr.addColorStop(1, '#4A4643'); return gr; }
// the espresso machine: a chrome Deco front, fan crest, gauge, one group with its portafilter; base = counter height
function machine(g, x, base, t, { flow = 0, level = 0, lit = 0 } = {}) {
  const box = (cx, y0, w, h, fill) => { const p = D.rectPts(cx - w / 2, y0, w, h); g.fillStyle = fill; g.fill(D.toPath(p, true)); D.gline(g, p, { w: 2, closed: true }); };
  g.save(); g.translate(x, base + 8); g.scale(1, .1); D.glow(g, 0, 0, 340, '#000000', .7); g.restore();
  if (lit > 0) D.glow(g, x, base - 330, 420, C.glowCol, .3 * lit);
  box(x, base - 560, 330, 520, '#1D0A12'); box(x, base - 44, 460, 44, chrome(g, x - 230, x + 230));                  // back, drip tray
  for (let i = 0; i < 11; i++) D.gline(g, [[x - 200 + i * 40, base - 40], [x - 200 + i * 40, base - 20]], { w: 1.6, alpha: .7 });
  for (const s of [-1, 1]) box(x + s * 190, base - 560, 50, 520, chrome(g, x + s * 190 - 25, x + s * 190 + 25));
  const head = [[x - 235, base - 420], [x - 235, base - 600], [x - 195, base - 600], [x - 195, base - 640], [x - 140, base - 640], [x - 140, base - 676], [x + 140, base - 676], [x + 140, base - 640], [x + 195, base - 640], [x + 195, base - 600], [x + 235, base - 600], [x + 235, base - 420]];
  g.fillStyle = chrome(g, x - 235, x + 235); g.fill(D.toPath(head, true)); D.gline(g, head, { w: 2.6, closed: true });
  D.fan(g, x, base - 676, 84, { a0: Math.PI, a1: TAU, ribs: 11, fill: C.gold1, ring: .3 });
  const pl = D.rectPts(x - 205, base - 470, 410, 34); g.fillStyle = K.accent; g.fill(D.toPath(pl, true)); D.gline(g, pl, { w: 1.6 });
  // the gauge
  const gy = base - 556, ga = -Math.PI * .75 + Math.PI * (1.0 * lit + .25 + .02 * Math.sin(t * 9) * lit);
  g.beginPath(); g.arc(x, gy, 62, 0, TAU); g.fillStyle = '#F7EFE4'; g.fill(); D.gline(g, D.arcPts(x, gy, 62, 0, TAU, 60), { w: 5 });
  for (let i = 0; i <= 8; i++) { const an = Math.PI * .8 + i / 8 * Math.PI * 1.4; D.gline(g, [[x + Math.cos(an) * 44, gy + Math.sin(an) * 44], [x + Math.cos(an) * 54, gy + Math.sin(an) * 54]], { w: 2, color: K.accentD }); }
  D.gline(g, [[x, gy], [x + Math.cos(ga - Math.PI * .25) * 42, gy + Math.sin(ga - Math.PI * .25) * 42]], { w: 4, color: '#C23A4E' }); g.beginPath(); g.arc(x, gy, 6, 0, TAU); g.fillStyle = K.accentD; g.fill();
  for (const s of [-1, 1]) { const on = s > 0 ? lit : 1; if (on > 0) D.glow(g, x + s * 130, gy, 46, C.bulb, .4 * on); g.beginPath(); g.arc(x + s * 130, gy, 15, 0, TAU); g.fillStyle = on > .2 ? C.bulb : '#3a2418'; g.fill(); D.gline(g, D.arcPts(x + s * 130, gy, 15, 0, TAU, 30), { w: 2 }); }
  // group, portafilter, spout
  box(x, base - 420, 150, 40, chrome(g, x - 75, x + 75)); box(x, base - 380, 118, 34, chrome(g, x - 59, x + 59));
  const hd = D.rectPts(x + 59, base - 376, 150, 24); g.fillStyle = '#2A1208'; g.fill(D.toPath(hd, true)); D.gline(g, hd, { w: 1.8 });
  for (const s of [-1, 1]) box(x + s * 16, base - 346, 14, 22, chrome(g, x + s * 16 - 7, x + s * 16 + 7));
  if (flow > 0) for (const s of [-1, 1]) { g.fillStyle = '#7A421E'; g.fillRect(x + s * 16 - 3.5 * flow, base - 324, 7 * flow, 324 - 44 - 100); }
  cup(g, x, base - 44, 130, { level, t, hot: lit });
}
// a tapered limb along a smooth curve
function limb(g, p0, p1, p2, w0, w1, col = '#CDA868') {
  const L = [], R = [];
  for (let i = 0; i <= 24; i++) {
    const k = i / 24, q = 1 - k, X = q * q * p0[0] + 2 * q * k * p1[0] + k * k * p2[0], Y = q * q * p0[1] + 2 * q * k * p1[1] + k * k * p2[1];
    const dx = 2 * q * (p1[0] - p0[0]) + 2 * k * (p2[0] - p1[0]), dy = 2 * q * (p1[1] - p0[1]) + 2 * k * (p2[1] - p1[1]), l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, k) / 2;
    L.push([X - dy / l * w, Y + dx / l * w]); R.unshift([X + dy / l * w, Y - dx / l * w]);
  }
  const p = [...L, ...R]; D.airbrush(g, p, { base: col, dir: -2.3 }); D.gline(g, p, { w: 1.4, closed: true, alpha: .8 });
}
// the customer: a generic gold Deco figure on a bar stool, in profile, under a wide hat
function cliente(g, x, base, t, a) {
  if (a <= 0) return;
  const P = (u, v) => [x + u, base + v], br = Math.sin(t * 1.6) * 3;
  g.save(); g.globalAlpha *= a; g.lineJoin = 'round';
  // stool
  D.gline(g, [P(0, -440), P(0, -20)], { w: 13 }); D.gline(g, D.arcPts(x, base - 190, 70, 0, TAU, 40, 13), { w: 4 });
  const ft = D.arcPts(x, base - 12, 112, 0, TAU, 48, 18); D.airbrush(g, ft, { base: K.accentD, dir: -2.3 }); D.gline(g, ft, { w: 2, closed: true });
  // far leg
  limb(g, P(120, -492), P(212, -470), P(150, -250), 50, 20, '#A88448');
  const st = [...D.arcPts(x, base - 452, 92, 0, Math.PI, 30, 16), ...D.arcPts(x, base - 476, 92, Math.PI, TAU, 30, 14)]; D.airbrush(g, st, { base: K.accentL, dir: -2.3 }); D.gline(g, st, { w: 2, closed: true });
  // near leg, crossed; the shoe
  limb(g, P(150, -520), P(232, -500), P(236, -292), 50, 19);
  const shoe = [P(226, -300), P(248, -300), P(298, -262), P(300, -252), P(252, -262), P(236, -240), P(230, -242)]; D.airbrush(g, shoe, { base: K.accent, dir: -2.3 }); D.gline(g, shoe, { w: 1.6, closed: true });
  // dress: skirt over the thigh, then the bodice
  const sk = [P(-46, -566), P(-66, -520), P(-60, -474), P(40, -470), P(168, -476), P(196, -500), P(178, -540), P(60, -560), P(40, -580)]; D.airbrush(g, sk, { base: K.accentL, dir: -2.3 }); D.gline(g, sk, { w: 1.8, closed: true });
  for (let i = 0; i < 4; i++) D.gline(g, [P(-20 + i * 8, -560), P(40 + i * 40, -480)], { w: 1, alpha: .55 });
  const bd = [P(-46, -562), P(-34, -640), P(-44, -712 + br), P(-16, -740 + br), P(22, -738 + br), P(44, -690 + br), P(36, -630), P(42, -570)]; D.airbrush(g, bd, { base: K.accent, dir: -2.3 }); D.gline(g, bd, { w: 1.8, closed: true });
  D.gline(g, [P(-44, -574), P(42, -580)], { w: 5 });
  // arm on the counter, neck, head, bob, hat
  limb(g, P(0, -716 + br), P(70, -590), P(214, -628), 30, 13);
  limb(g, P(4, -730 + br), P(8, -752 + br), P(14, -776 + br), 24, 20);
  const hx = x + 24, hy = base - 806 + br;
  g.beginPath(); g.ellipse(hx, hy, 32, 38, .16, 0, TAU); g.fillStyle = '#D9B576'; g.fill(); g.strokeStyle = rgba(C.gold2, .7); g.lineWidth = 1.2; g.stroke();
  g.beginPath(); g.moveTo(hx + 28, hy - 8); g.lineTo(hx + 41, hy + 8); g.lineTo(hx + 27, hy + 11); g.closePath(); g.fillStyle = '#D9B576'; g.fill();
  g.beginPath(); g.ellipse(hx - 16, hy + 3, 28, 42, .1, 0, TAU); g.fillStyle = '#220812'; g.fill();
  g.beginPath(); g.ellipse(hx + 14, hy + 19, 7, 3.4, .2, 0, TAU); g.fillStyle = '#C23A4E'; g.fill(); D.gline(g, [[hx + 10, hy - 2], [hx + 24, hy + 1]], { w: 2.6, color: '#2A0A16' });
  g.save(); g.translate(hx - 2, hy - 24); g.rotate(-.14);
  const cr = [...D.arcPts(0, 0, 44, Math.PI, TAU, 30, 40)]; D.airbrush(g, cr, { base: K.accentD, dir: -2.3 }); D.gline(g, cr, { w: 1.8, closed: true });
  const bm = D.arcPts(0, 4, 104, 0, TAU, 60, 15); D.airbrush(g, bm, { base: K.accentD, dir: -2.3 }); D.gline(g, bm, { w: 2, closed: true }); D.gline(g, [[-43, -8], [43, -8]], { w: 6 }); g.restore();
  g.restore();
}
function counter(g, x0, y, x1, base, a, inset = 26) {
  g.save(); g.globalAlpha *= a;
  const p = D.rectPts(x0 + inset, y + 26, x1 - x0, base - y - 26), gr = g.createLinearGradient(0, y, 0, base); gr.addColorStop(0, '#4A142A'); gr.addColorStop(1, '#1E0610'); g.fillStyle = gr; g.fill(D.toPath(p, true)); D.gline(g, p, { w: 2 });
  for (let x = x0 + inset + 40; x < x1; x += 110) { D.gline(g, D.rectPts(x, y + 70, 78, base - y - 120), { w: 1.4, alpha: .7 }); D.fan(g, x + 39, base - 56, 32, { a0: Math.PI, a1: TAU, ribs: 7, fill: C.gold1, ring: .3 }); }
  const tp = D.rectPts(x0, y, x1 - x0 + 30, 26); g.fillStyle = D.goldGrad(g, x0, y, x1, y); g.fill(D.toPath(tp, true)); g.restore();
}
function bottle(g, x, base, h, label, col, { a = 1, lit = 0 } = {}) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a;
  if (lit > 0) D.glow(g, x, base - h * .45, h * .8, C.glowCol, .4 * lit);
  const w = h * .19, n = h * .065, sh = base - h * .62, p = [[x - w, base], [x - w, sh], [x - n, sh - h * .12], [x - n, base - h * .93], [x + n, base - h * .93], [x + n, sh - h * .12], [x + w, sh], [x + w, base]];
  D.airbrush(g, p, { base: col, dir: -2.3 }); D.gline(g, p, { w: 2, closed: true });
  const cap = D.rectPts(x - n * 1.3, base - h, n * 2.6, h * .08); g.fillStyle = C.gold1; g.fill(D.toPath(cap, true)); D.gline(g, cap, { w: 1.2 });
  const lb = D.rectPts(x - w * .96, base - h * .46, w * 1.92, h * .27); g.fillStyle = '#F6EBDD'; g.fill(D.toPath(lb, true)); D.gline(g, lb, { w: 1.6 });
  plainText(g, label, x, base - h * .295, { size: 21, font: 'Josefin', weight: 600, color: K.accentD, track: 1, shadow: false });
  g.restore();
}
function barSpoon(g, x0, y0, x1, y1, a = 1) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a;
  const n = 40, pts = []; for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]);
  D.gline(g, pts, { w: 7, sheen: .5 });
  for (let i = 1; i < n; i += 2) { const [x, y] = pts[i]; D.gline(g, [[x - 5, y - 3], [x + 5, y + 3]], { w: 1.4, alpha: .8 }); }
  g.beginPath(); g.ellipse(x1, y1 + 8, 22, 9, Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, 0, TAU); g.fillStyle = D.goldFlat(g, x1, y1 + 8, 22); g.fill();
  D.fan(g, x0, y0, 20, { a0: Math.PI, a1: TAU, ribs: 5, fill: C.gold1, ring: .3 }); g.restore();
}
function stream(g, t, pours, cols, x, top, bot, w0 = 13) {
  pours.forEach(([a, b], i) => {
    if (t < a - .05 || t > b + .1) return;
    const w = w0 * ss(seg(t, a - .05, a + .06)) * (1 - ss(seg(t, b - .05, b + .08))), y0 = top + (bot - top) * ss(seg(t, b - .04, b + .08)), c = cols[i];
    g.save(); const gr = g.createLinearGradient(0, y0, 0, bot); gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(.25, rgba(c, .95)); gr.addColorStop(1, rgba(c, .95));
    g.fillStyle = gr; g.fillRect(x - w / 2, y0, w, bot - y0); g.restore(); D.glow(g, x, bot, 80, c, .22);
  });
}

function cross(g, t, cut, A, Bf, key) {
  const x = ss(seg(t, cut - .2, cut + .35));
  if (x < 1) A(g, t);
  if (x > 0) { const [c, h] = layer(key); Bf(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); }
}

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

// ---------- 2 · the recipe, poured; the foam and three beans ----------
function pourMix(t) {
  let ml = 0, col = STAGE_COL[0], a = STAGE_A[0];
  POUR.forEach(([s, e], i) => { const p = ss(seg(t, s, e)); ml += p * VOL[i]; if (p > 0 && i) { col = mix(STAGE_COL[i - 1], STAGE_COL[i], p); a = lerp(STAGE_A[i - 1], STAGE_A[i], p); } });
  return { lvl: ml / 70, col, a };
}
function opening(g, t) {
  bg(g);
  g.save();
  zoom(g, CX, 1150, lerp(1.0, 1.06, ss(seg(t, 3.3, 16.3))));
  D.sunburst(g, CX, 1180, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(C.gold1, .06) });
  D.chevrons(g, 0, W, 1520, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .35) });
  D.archFrame(g, CX, 1500, 820, 1160, { rings: 3, gap: 14, steps: 3, crown: 'round', fill: rgba(C.ink, .7) });
  const wk = seg(t, WAKE - .1, WAKE + 1.2);   // « réveille »: a burst of light behind the glass
  if (wk > 0) { D.glow(g, CX, 960, 470, AMBER, .45 * Math.sin(Math.min(1, wk * 1.6) * Math.PI * .5) * (1 - .45 * wk)); D.sunburst(g, CX, 960, { rays: 40, r0: 320, r1: 320 + 130 * eo(wk), mode: 'lines', w: 2, alpha: .6 }); }
  D.gline(g, [[CX - 330, 1480], [CX + 330, 1480]], { w: 3 }); D.gline(g, [[CX - 300, 1492], [CX + 300, 1492]], { w: 1.2 });
  const rimY = 860, R = 290, pm = pourMix(t), lvl = pm.lvl * .82, lift = ss(seg(t, 3.4, 4.0));
  D.glow(g, CX, 960, 330, AMBER, .16 * lift);
  stream(g, t, POUR, POUR_COL, CX - 40, 480, coupeLevelY(rimY, R, Math.max(lvl, .05)) - 4);
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  g.save(); g.globalAlpha *= lerp(.55, 1, pm.a); drink(g, CX, rimY, R, { color: pm.col, core: mix('#FFFFFF', '#B8743C', ss(seg(t, 5.9, 6.6))), level: lvl, foamK: ss(seg(t, ...FOAM0)), drop: fall(t, BEAN0, 560), t }); g.restore();
  g.restore();
  if (t > BEAN0[2] && t < BEAN0[2] + .45) D.sparkle(g, CX + 120, 870, 34 * Math.sin(seg(t, BEAN0[2], BEAN0[2] + .45) * Math.PI));
  const ga = lift * (1 - ss(seg(t, 11.5, 11.9)));
  ML.forEach((ml, i) => {
    const y = 1180 - i * 84, s = POUR[i][0], on = t >= s ? (t < s + .18 ? 1.6 - (t - s) / .18 * .6 : 1) : 0, x = CX + 274;
    D.gline(g, [[x - 28, y], [x - 10, y]], { w: 1.6, alpha: ga });
    g.save(); g.globalAlpha *= ga;
    if (on > 0) D.glow(g, x + 10, y, 46, C.bulb, .45 * Math.min(1, on));
    g.beginPath(); g.arc(x + 10, y, 11, 0, TAU); g.fillStyle = on > 0 ? mix(C.bulb, '#ffffff', clamp(on - 1, 0, .6)) : '#2a1a12'; g.fill();
    g.strokeStyle = C.gold2; g.lineWidth = 2; g.stroke(); g.restore();
    T.goldText(g, ml, x + 62, y + 13, { size: 36, font: 'Italiana', alpha: ga * (on > 0 ? 1 : .45), shadow: false });
  });
  T.goldText(g, 'ml', CX + 336, 1240, { size: 26, font: 'Josefin', weight: 600, alpha: ga * .7, shadow: false });
  g.restore();
  T.titleBar(g, 'Espresso Martini', CX, 300, { p: seg(t, TITLE - .1, TITLE + 1.1), size: 92, track: 1, sheen: lerp(-.2, 1.2, seg(t, 14.2, 15.2)), wings: false, pad: 60 });
}

// ---------- 3 · London 1983: Soho, Dick Bradsell and the coffee machine ----------
let LSIGN = null;
function london(g, t) {
  bg(g);
  D.sunburst(g, CX, 1080, { rays: 60, r0: 0, r1: 1700, mode: 'wedges', colorA: rgba(K.coupe, .09) });
  const sky = g.createLinearGradient(0, 600, 0, 1180); sky.addColorStop(0, rgba(K.accentL, 0)); sky.addColorStop(1, rgba(K.accentL, .42)); g.fillStyle = sky; g.fillRect(0, 600, W, 600);
  londres(g, 1180, ss(seg(t, DOORS_A[1], DOORS_A[1] + 1)));
  LSIGN = LSIGN || B.buildSign('LONDON', { size: 220, spacing: 19 });
  const s = 860 / LSIGN.w; B.drawSign(g, LSIGN, CX - LSIGN.w * s / 2, 200, s, { lit: B.litSequence(t, LON_T, { chaseFrom: 18.4, chaseSpeed: 12 }) });
  const bp = seg(t, Y1983 - .3, Y1983 + .45); if (bp > 0) T.yearBadge(g, '1983', CX, 620, 92, { p: bp });
  D.gline(g, [[60, 1490], [W - 60, 1490]], { w: 3 }); D.gline(g, [[90, 1504], [W - 90, 1504]], { w: 1.2 });
  D.fishScale(g, 60, 1510, W - 120, 220, 26, { stroke: rgba(C.gold1, .25), fillA: C.panelB, fillB: C.panelA });
  T.titleBar(g, 'Soho Brasserie', CX, 1360, { p: seg(t, SOHO - 1.7, SOHO - .6), size: 80, track: 1, wings: false, sheen: .45, pad: 56 });
}
function bar(g, t) {
  stage(g, { tint: AMBER, a: .08 });
  T.titleBar(g, 'Dick Bradsell', CX, 310, { p: seg(t, CUT_B + .05, DICK + .3), size: 96, track: 2, sub: 'LE BARMAN', subSize: 26, sheen: .45, wings: false, pad: 60 });
  const lift = ss(seg(t, CUT_B, CUT_B + .5)), mv = eio(seg(t, MACH - .3, MACH + .4)), base = 1290;
  counter(g, -40, base, W + 40, 1500, lift);
  const R = lerp(200, 128, mv), gx = lerp(CX, 200, mv);
  g.save(); g.globalAlpha *= lift; drink(g, gx, base - R * 1.95, R, { t }); g.restore();
  if (mv > 0) { g.save(); g.translate((1 - mv) * 760, 0); const lt = ss(seg(t, FLOW[0] - .15, FLOW[0] + .15)); machine(g, 690, base, t, { flow: ss(seg(t, FLOW[0], FLOW[0] + .12)), level: ss(seg(t, FLOW[0] + .1, FLOW[1])), lit: lt }); g.restore(); }
}

// ---------- 4 · the legend: « Réveille-moi… puis assomme-moi » ----------
function legende(g, t) {
  stage(g, { tint: K.coupe, a: .08 });
  T.titleBar(g, 'La légende', CX, 270, { p: seg(t, CUT_C, CUT_C + 1.0), size: 96, track: 2, sheen: .45, wings: false, pad: 60 });
  const lift = ss(seg(t, CUT_C, CUT_C + .5)), base = 1480, cy = base - 612;
  D.beam(g, 330, 400, Math.PI / 2, 1080, 460, .14 * lift);
  const come = eo(seg(t, 26.25, SIT));
  cliente(g, 260 - (1 - come) * 70, base, t, ss(seg(t, 26.15, 26.65)));
  counter(g, 440, cy, W + 40, base, lift, 150);
  D.gline(g, [[60, base + 6], [W - 60, base + 6]], { w: 3, alpha: lift });
  // what she asks for, in pictures: a rising sun, then the moon
  const bk = back(seg(t, 28.75, 29.2), 1.3), bx = 730, by = 610, r = 165;
  if (bk > .001) {
    g.save(); g.globalAlpha *= clamp(bk); g.translate(bx, by); g.scale(bk, bk);
    const oc = []; for (let i = 0; i <= 8; i++) { const an = Math.PI / 8 + i * TAU / 8; oc.push([Math.cos(an) * r * 1.28, Math.sin(an) * r]); }
    const tail = [[-r * 1.0, r * .35], [-r * 1.75, r * .75], [-r * .7, r * .8]]; g.fillStyle = C.panelB; g.fill(D.toPath(tail, true)); D.gline(g, tail, { w: 2.2 });
    const night = ss(seg(t, MOONR - .35, MOONR + .1)), sun = eo(seg(t, SUNR - .15, SUNR + .55)), path = D.toPath(oc, true);
    g.save(); g.clip(path);
    const bgc = g.createLinearGradient(0, -r, 0, r); bgc.addColorStop(0, mix('#5A1C34', '#12061C', night)); bgc.addColorStop(1, mix(mix('#2A0E1C', '#E8883C', sun), '#2A1040', night)); g.fillStyle = bgc; g.fillRect(-r * 1.4, -r, r * 2.8, r * 2);
    const sy = lerp(r * 1.3, r * .25, sun) + night * r * 1.4;
    D.sunburst(g, 0, sy, { rays: 28, r0: 80, r1: 80 + 170 * sun, mode: 'lines', w: 2.4, alpha: .8 * (1 - night) });
    g.beginPath(); g.arc(0, sy, 72, 0, TAU); const sg = g.createLinearGradient(0, sy - 72, 0, sy + 72); sg.addColorStop(0, '#FFE7A0'); sg.addColorStop(1, '#F08A2C'); g.fillStyle = sg; g.fill(); D.gline(g, D.arcPts(0, sy, 72, 0, TAU, 60), { w: 2.4 });
    if (night > 0) {
      const my = lerp(-r * 1.4, -r * .05, night); D.glow(g, 0, my, 130, '#F6E7C0', .35 * night);
      g.save(); g.globalAlpha *= night; g.beginPath(); g.arc(0, my, 70, .35 * Math.PI, 1.65 * Math.PI); g.quadraticCurveTo(-34, my, 70 * Math.cos(.35 * Math.PI), my + 70 * Math.sin(.35 * Math.PI)); g.closePath(); g.fillStyle = '#F6E7C0'; g.fill(); g.restore();
      [[-130, -70], [110, -80], [140, 40], [-110, 70], [70, 90]].forEach(([x, y], i) => D.sparkle(g, x, y, (12 + 5 * Math.sin(t * 5 + i)) * night, { glow: .4 }));
    }
    g.restore(); D.gline(g, oc, { w: 3, closed: true }); g.restore();
    const f = flash(t, SUNR, .6) + flash(t, MOONR, .6); if (f > 0) D.glow(g, bx, by, 300, C.glowCol, .3 * f);
  }
}

// ---------- 5 · vodka and a fresh espresso; first name, then the second ----------
function naissance(g, t) {
  stage(g, { tint: AMBER, a: .08 });
  const lift = ss(seg(t, CUT_D, CUT_D + .4)), base = 1190, k = ss(seg(t, ...FILL));
  D.gline(g, [[90, base + 4], [W - 90, base + 4]], { w: 3, alpha: lift }); D.gline(g, [[120, base + 16], [W - 120, base + 16]], { w: 1.2, alpha: lift });
  const vb = eo(seg(t, GRAB - .5, GRAB)), cb = back(seg(t, CUP - .3, CUP + .15), 1.2);
  const tilt = eio(seg(t, FILL[0] - .35, FILL[0])) * (1 - eio(seg(t, FILL[1], FILL[1] + .35)));
  const R = 190, rimY = base - R * 1.95;
  g.save(); g.globalAlpha *= lift; drink(g, CX, rimY, R, { level: .82 * k, foamK: ss(seg(t, FILL[1] - .1, FILL[1] + .4)), drop: fall(t, [36.35, 36.5, 36.65], 380), t }); g.restore();
  if (k > 0 && k < 1) for (const [x, c] of [[CX - 34, VOD], [CX + 34, ESP]]) stream(g, t, [FILL], [c], x, rimY - 250, coupeLevelY(rimY, R, Math.max(.05, .82 * k)), 12);
  if (vb > 0) bottle(g, 215 - (1 - vb) * 330, base, 480, 'VODKA', '#7FA0A8', { a: 1, lit: flash(t, GRAB, .8) });
  if (cb > .001) { g.save(); g.globalAlpha *= clamp(cb); g.translate(0, (1 - cb) * 60); cup(g, 870, base, 135, { t, level: 1 }); g.restore(); if (t >= CUP) D.glow(g, 870, base - 80, 200, C.glowCol, .3 * flash(t, CUP, .8)); }
  // the name on the card
  const ca = ss(seg(t, 32.6, 33.0)), oa = ss(seg(t, OLDN - .35, OLDN - .05)), sw = ss(seg(t, NEWN - .1, NEWN + .3));
  if (ca > 0) {
    g.save(); g.globalAlpha *= ca; const p = D.rectPts(150, 250, 780, 210); g.fillStyle = rgba(C.panelB, .9); g.fill(D.toPath(p, true)); D.gline(g, p, { w: 2.4 }); D.gline(g, D.rectPts(166, 266, 748, 178), { w: 1.1 }); D.fan(g, CX, 250, 34, { a0: Math.PI, a1: TAU, ribs: 7, fill: C.gold1, ring: .3 }); g.restore();
    goldWord(g, '?', CX, 392, 110, ca * (1 - oa), 'DMSerif'); goldWord(g, 'Vodka Espresso', CX, 385, 88, oa * (1 - sw), 'DMSerif');
    strike(g, 230, 356, 850, 356, eo(seg(t, 38.55, 38.8)) * (1 - sw), 6);
    goldWord(g, 'Espresso Martini', CX, 385, 88, sw, 'DMSerif'); if (sw > 0 && sw < 1) D.glow(g, CX, 355, 360, C.glowCol, .4 * Math.sin(sw * Math.PI));
  }
}

// ---------- 6 · not a real Martini: only the stem ----------
function pasvrai(g, t) {
  stage(g);
  T.titleBar(g, 'Un vrai Martini ?', CX, 300, { p: seg(t, SC[0] - .1, SC[0] + 1.0), size: 86, track: 1, sheen: .45, wings: false, pad: 56 });
  const lift = ss(seg(t, SC[0] + .1, SC[0] + .6)), base = 1290, n = ss(seg(t, VRAI, VRAI + .3));
  D.gline(g, [[90, base + 10], [W - 90, base + 10]], { w: 3, alpha: lift }); D.gline(g, [[120, base + 22], [W - 120, base + 22]], { w: 1.2, alpha: lift });
  const R = 185, st = ss(seg(t, STEM - .15, STEM + .25));
  g.save(); g.globalAlpha *= lift;
  g.save(); g.globalAlpha *= 1 - .3 * n * (1 - st * .6); martiniGlass(g, 285, base - R * 2.0, R, { level: .72 }); g.restore();
  drink(g, 795, base - R * 1.95, R, { t });
  g.restore();
  strike(g, 285 - 210, base - 400, 285 + 210, base - 170, eo(seg(t, VRAI, VRAI + .3)) * (1 - st), 9);
  if (st > 0) {   // both stems light up
    for (const [x, y] of [[285, base - R * 1.05], [795, base - R * 1.33]]) { D.glow(g, x, (y + base) / 2, 130, C.glowCol, .5 * st); D.gline(g, [[x, y + 6], [x, lerp(y, base - 8, st)]], { w: 9, glow: 1, color: C.goldHi }); }
    D.gline(g, [[lerp(CX, 330, st), base - 100], [lerp(CX, 750, st), base - 100]], { w: 2 });
    plainText(g, 'LE VERRE À PIED', CX, base - 122, { size: 30, font: 'Josefin', weight: 600, color: K.rose, track: 4, alpha: st });
  }
}

// ---------- 7 · category: short drink ----------
function category(g, t) {
  stage(g);
  const cy = 1010, r = 370, inA = ss(seg(t, SC[1] + .1, SC[1] + .7));
  g.save(); g.globalAlpha *= inA; g.translate(0, (1 - inA) * 40);
  const v = .35 * back(seg(t, SEVENTY - .5, SEVENTY + .35), 1.6), lim = t > LIMIT ? 1 : 0, lf = flash(t, LIMIT, .7);
  T.dial(g, CX, cy, r, v, { labels: ['0', '5', '10', '15', '20'], lit: flash(t, SEVENTY, .4) });
  if (lim) D.glow(g, CX, cy - r * 1.3, 120, '#ff6a6a', .25 + .4 * lf);
  D.gline(g, [[CX, cy - r * 1.18], [CX, cy - r * 1.42]], { w: 5, color: lim ? mix('#E8566B', '#ffffff', lf * .5) : rgba(C.gold1, .5) });
  T.goldText(g, '10 cl', CX + 118, cy - r * 1.27, { size: 40, font: 'Josefin', weight: 600, alpha: ss(seg(t, 47.4, 47.7)), shadow: false });
  plainText(g, 'CENTILITRES', CX, cy + 92, { size: 26, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: .8, shadow: false });
  g.restore();
  const dp = back(seg(t, SEVENTY - .02, SEVENTY + .4));
  if (dp > 0) { g.save(); g.globalAlpha *= clamp(dp); g.translate(CX, 1330); g.scale(dp, dp); g.translate(-CX, -1330); T.decoDigits(g, '70', CX - 50, 1330, 110); T.goldText(g, 'ml', CX + 95, 1330, { size: 54, font: 'Josefin', weight: 600, shadow: false }); g.restore(); }
  chapter(g, t, 'Short drink', 'CATÉGORIE', SC[1] + .3);
}

// ---------- 8 · type: after dinner ----------
function type(g, t) {
  stage(g, { tint: AMBER, a: .1 });
  const cy = 950, r = 285, inA = ss(seg(t, SC[2] + .1, SC[2] + .7));
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 48, r0: r * 1.25, r1: r * 1.25 + 260 * eo(seg(t, SC[2] + .1, SC[2] + 1.1)), mode: 'lines', w: 1.4, alpha: .5 });
  const k = eio(seg(t, SPIN[0], SPIN[1]));
  T.clockFace(g, CX, cy, r, { h: lerp(12, 22, k), m: lerp(0, 600, k) % 60, roman: true, lit: flash(t, SPIN[1], .8) });
  g.restore();
  goldWord(g, 'Après le repas', CX, 1440, 96, ss(seg(t, REPAS - .35, REPAS)));
  chapter(g, t, 'After dinner', 'TYPE', SC[2] + .1);
}

// ---------- 9 · glassware: the coupe ----------
function glassware(g, t) {
  stage(g);
  const rimY = 820, R = 260, lift = ss(seg(t, SC[3] + .1, SC[3] + .7)), bottom = rimY + R * .62, footY = bottom + R * 1.22;
  D.gline(g, [[CX - 360, footY + 30], [CX + 360, footY + 30]], { w: 3, alpha: lift }); D.gline(g, [[CX - 330, footY + 42], [CX + 330, footY + 42]], { w: 1.2, alpha: lift });
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40); coupe(g, CX, rimY, R, { color: '#EFE6CF', level: 0, zest: false }); g.restore();
  const lab = (x, y, s, al, align = 'center') => plainText(g, s, x, y, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: al, align });
  bracket(g, [CX - 120, footY], [CX - 120, bottom], eo(seg(t, PIED - .1, PIED + .4))); lab(CX - 145, (footY + bottom) / 2 + 12, 'À PIED', ss(seg(t, PIED, PIED + .3)), 'right');
  bracket(g, [CX - R, rimY - 70], [CX + R, rimY - 70], eo(seg(t, EVASE - .1, EVASE + .4)), 16, false); lab(CX, rimY - 98, 'ÉVASÉ', ss(seg(t, EVASE, EVASE + .3)));
  goldWord(g, '15 – 20 cl', CX + 270, (footY + bottom) / 2 + 20, 64, ss(seg(t, 57.2, 57.6)));
  const ia = ss(seg(t, NOICE - .4, NOICE - .1));
  if (ia > 0) { iceCube(g, CX, 1440, 90, .15, '#CFE6F0', ia); strike(g, CX - 80, 1380, CX + 80, 1500, eo(seg(t, NOICE, NOICE + .25)), 6); lab(CX, 1556, 'SANS GLACE', ss(seg(t, NOICE, NOICE + .3))); }
  chapter(g, t, 'Coupe', 'VERRE', SC[3] + .3);
}

// ---------- 10 · technique: the shaker, the app's first six steps ----------
const CG = { x: 300, rimY: 880, R: 170 };
const BT = { x: 690, base: 1200, wt: 230, wb: 168, h: 380 };
const SM = { x: 905, base: 1200, wt: 176, wb: 134, h: 250 };
function technique(g, t) {
  stage(g);
  const lift = ss(seg(t, SC[4] + .1, SC[4] + .8));
  D.gline(g, [[80, BT.base + 26], [W - 80, BT.base + 26]], { w: 3, alpha: lift }); D.gline(g, [[110, BT.base + 38], [W - 110, BT.base + 38]], { w: 1.2, alpha: lift });
  const small = Math.min(1, POUR2.reduce((s, [a, b], i) => s + ss(seg(t, a, b)) * FRAC[i], 0));
  const join = eio(seg(t, JOIN, JOIN + .3)), shk = t >= SHAKE[0] && t < SHAKE[1] ? Math.sin(TAU * 8 * (t - SHAKE[0])) * (1 - .3 * seg(t, SHAKE[0], SHAKE[1])) : 0;
  const lift2 = eio(seg(t, SHAKE[1] - .02, SHAKE[1] + .14)), tip = eio(seg(t, PASS[0] - .14, PASS[0] + .14)) * (1 - eio(seg(t, PASS[1], PASS[1] + .4)));
  const back2 = ss(seg(t, PASS[1] + .1, PASS[1] + .5)), drain = Math.sin(Math.PI * seg(t, DRAIN - .1, DRAIN + .9));
  if (t >= ICE_T - .05 && t < JOIN) [[-.22, 0], [.18, .05], [0, .1], [-.05, -.06]].forEach(([dx, dd], i) => {
    const k = ei(seg(t, ICE_T - .05 + dd, ICE_T + .2 + dd)); if (k > 0) iceCube(g, BT.x + dx * BT.wt + drain * 28, lerp(500, BT.base - BT.h + 18, k) + drain * 18, 52, .3 * i + .3 * drain, '#CFE6F0', lift);
  });
  g.save(); g.globalAlpha *= lift;
  {
    const bx = lerp(BT.x - 90 * drain, CG.x + 344, tip), by = lerp(BT.base, CG.rimY - 337, tip), rot = -2.05 * tip + .32 * drain + .18 * shk, shx = 14 * shk;
    tin(g, bx + shx, by, BT.wt, BT.wb, BT.h, { rot, fill: t > JOIN && t < PASS[1] ? 1 : 0 });
    if (drain > .01) { const lipX = bx + Math.sin(.32 * drain) * BT.h + BT.wt / 2 * Math.cos(.32 * drain), lipY = by - Math.cos(.32 * drain) * BT.h + BT.wt / 2 * Math.sin(.32 * drain); D.gline(g, [[lipX, lipY], [lipX + 10, lipY + 180 * drain]], { w: 4, color: rgba('#CFE6F0', .8 * drain) }); }
    if (t < JOIN) tin(g, SM.x + 60 * drain, SM.base, SM.wt, SM.wb, SM.h, { fill: small });
    else if (t < SHAKE[1] + .2) { if (lift2 < .97) {
      const topY = BT.base - BT.h + 36, x = lerp(SM.x, BT.x, join), y = lerp(SM.base, topY - SM.h, join) - Math.sin(Math.PI * join) * 160 - lift2 * 320;
      g.save(); g.translate(BT.x + shx, BT.base); g.rotate(.18 * shk); g.translate(-BT.x, -BT.base); g.globalAlpha *= 1 - lift2;
      g.translate(x, y); g.rotate(Math.PI * join); g.translate(-x, -y); tin(g, x, y, SM.wt, SM.wb, SM.h, { fill: 0 }); g.restore();
    } } else tin(g, SM.x, SM.base, SM.wt, SM.wb, SM.h, { fill: 0, alpha: back2 });
  }
  g.restore();
  // --- the coupe: ice in, stirred, ice out, and the drink ---
  const lvl = .82 * ss(seg(t, PASS[0] + .05, PASS[1]));
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  if (lvl > 0) drink(g, CG.x, CG.rimY, CG.R, { level: lvl, foamK: ss(seg(t, PASS[0] + .3, PASS[1] + .2)), beans: 0, t }); else coupe(g, CG.x, CG.rimY, CG.R, { color: '#CFE6F0', level: 0, zest: false, bubbles: 0, t });
  g.restore();
  const stir = t >= STIR[0] - .2 && t < STIR[1] + .2 ? ss(seg(t, STIR[0] - .2, STIR[0])) * (1 - ss(seg(t, STIR[1], STIR[1] + .2))) : 0, w = (t - STIR[0]) * 8;
  if (t >= ICE_C - .05 && t < ICE_OUT + .6) {
    const out = ei(seg(t, ICE_OUT, ICE_OUT + .45));
    [[-.4, .25, 64], [.05, .3, 60], [.42, .22, 56]].forEach(([dx, dy, s], i) => {
      const k = ei(seg(t, ICE_C - .05 + i * .05, ICE_C + .2 + i * .05)), o = stir * 12 * Math.sin(w + i * 2);
      if (k > 0) iceCube(g, CG.x + dx * CG.R + o - out * (180 + 60 * i), lerp(480, CG.rimY + dy * CG.R, k) - out * (420 + 50 * i), s, .25 * i + out * 3 + stir * .15 * Math.sin(w + i), '#CFE6F0', lift * (1 - out));
    });
  }
  if (stir > 0) barSpoon(g, CG.x + 130 + 14 * Math.cos(w), CG.rimY - 330 - (1 - stir) * 120, CG.x + 45 * Math.cos(w), CG.rimY + 74 + 8 * Math.sin(w) - (1 - stir) * 120, stir);
  stream(g, t, POUR2, POUR_COL, SM.x - 20, 560, SM.base - SM.h, 11);
  if (t > PASS[0] - .02 && t < PASS[1] + .1) {
    const bot = coupeLevelY(CG.rimY, CG.R, Math.max(lvl, .05)), sw = 10 * ss(seg(t, PASS[0], PASS[0] + .08)) * (1 - ss(seg(t, PASS[1] - .08, PASS[1] + .05)));
    g.save(); g.fillStyle = rgba(EM, .95); g.fillRect(CG.x + 60 - sw / 2, CG.rimY - 62, sw, bot - CG.rimY + 62); g.restore(); D.glow(g, CG.x + 60, bot, 70, EM, .3);
  }
  const m = seg(t, STEP[0] - .05, STEP[0] + .65);
  if (m > 0 && m < 1) { D.glow(g, lerp(CG.x - 180, CG.x + 180, ss(m)), CG.rimY + 40, 120, '#fff6e0', .3 * Math.sin(m * Math.PI)); D.sparkle(g, lerp(CG.x - 150, CG.x + 150, ss(m)), CG.rimY - 10, 24 * Math.sin(m * Math.PI)); }
  if (t > SHAKE[0] && t < SHAKE[1]) D.speedLines(g, BT.x + 170, BT.base - BT.h * .6, 0, { n: 4, len: 90, spread: 40, alpha: .6 });
  let cur = -1;
  STEP.forEach((s, i) => { const on = t >= s; if (on) cur = i; T.floorMedallion(g, String(i + 1), CX + (i - 2.5) * 162, 1400, 46, { alpha: lift * (on ? 1 : .32), lit: flash(t, s, .6) + (on ? .25 : 0) }); });
  if (cur >= 0) plainText(g, STEP_LBL[cur], CX, 1500, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, STEP[cur], STEP[cur] + .25)) });
  chapter(g, t, 'Le shaker', 'TECHNIQUE', SC[4] + .35);
}

// ---------- 11 · the secret: the foam, and the three beans ----------
function mousse(g, t) {
  stage(g, { tint: AMBER, a: .09 });
  chapter(g, t, 'La mousse', 'LE SECRET', SC[5] + .1);
  const rimY = 880, R = 300, base = rimY + R * 1.95, lift = ss(seg(t, SC[5] + .1, SC[5] + .6)), fk = eio(seg(t, MOUSSE - .35, MOUSSE + 1.0));
  D.glow(g, CX, 980, 430, AMBER, .22 * lift);
  D.gline(g, [[CX - 380, base], [CX + 380, base]], { w: 3, alpha: lift }); D.gline(g, [[CX - 350, base + 12], [CX + 350, base + 12]], { w: 1.2, alpha: lift });
  const out = 1 - ss(seg(t, 82.2, 82.6)), ca = ss(seg(t, CREME - .35, CREME)) * out, ia = ss(seg(t, GLACE - .4, GLACE - .05)) * out;
  g.save(); g.globalAlpha *= lift; drink(g, CX, rimY, R, { level: .84, foamK: fk, drop: fall(t, BEAN, 420), t }); g.restore();
  if (fk > 0 && fk < 1) for (let i = 0; i < 40; i++) { const ph = (t * 1.3 + D.hash(i * 3.3)) % 1, an = D.hash(i * 7.1) * TAU; g.beginPath(); g.arc(CX + Math.cos(an) * R * .8 * Math.sqrt(D.hash(i)), coupeLevelY(rimY, R, .84) - 60 * ph, 3 + 4 * D.hash(i * 2), 0, TAU); g.strokeStyle = rgba('#FFE9C4', .7 * Math.sin(ph * Math.PI) * Math.sin(fk * Math.PI)); g.lineWidth = 1.6; g.stroke(); }
  // where it comes from: the crema, shaken with ice
  if (ca > 0) { cup(g, 215, 720 + (1 - ca) * 30, 125, { t, a: ca, hot: .6 }); plainText(g, 'LA CRÈME', 215, 780, { size: 30, font: 'Josefin', weight: 600, color: K.rose, track: 5, alpha: ca }); D.gline(g, [[330, 700], [lerp(330, 400, ca), lerp(700, 830, ca)]], { w: 2.2, alpha: ca }); }
  if (ia > 0) { [[-42, 0, .2], [40, -8, -.25], [0, -70, .1]].forEach(([dx, dy, r], i) => iceCube(g, 865 + dx, 670 + dy + (1 - ia) * -60, 78, r + (1 - ia), '#CFE6F0', ia)); plainText(g, 'LA GLACE', 865, 780, { size: 30, font: 'Josefin', weight: 600, color: K.rose, track: 5, alpha: ia }); D.gline(g, [[750, 700], [lerp(750, 680, ia), lerp(700, 830, ia)]], { w: 2.2, alpha: ia }); }
  if (t > BEAN[2] && t < BEAN[2] + .4) D.sparkle(g, CX + 110, 890, 36 * Math.sin(seg(t, BEAN[2], BEAN[2] + .4) * Math.PI));
}

// ---------- 12 · balance: 30 / 25 / 10 / 5 ----------
function balance(g, t) {
  stage(g, { tint: AMBER, a: .06 });
  const I = SC.length - 1, cy = 930, R = 255, b = ss(seg(t, BLEND[0], BLEND[1])), rot = .9 * ss(seg(t, BLEND[0], 95.5)), inA = ss(seg(t, SC[I] + .1, SC[I] + .7));
  const COL = ['#DCE4E4', '#7A4422', '#B5672C', '#EBCB8C'], DARK = [1, 0, 0, 1], done = mix(EM, AMBER, .28);
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 60, r0: R * 1.12, r1: R * 1.12 + 200 * eo(seg(t, SC[I] + .2, SC[I] + 1.2)), mode: 'lines', w: 1.3, alpha: .45 });
  D.gline(g, D.arcPts(CX, cy, R + 14, 0, TAU, 96), { w: 2.2 });
  let acc = 0; const labels = [], mids = [];
  FRAC.forEach((f, i) => {
    const span = f * TAU, a0 = -Math.PI / 2 + acc + rot; acc += span;
    const am = a0 + span / 2; mids.push(am);
    const p = eio(seg(t, WEDGE[i] - .05, WEDGE[i] + .35)); if (p <= 0) return;
    const rt = ROLE[ROLE_W.findIndex(w => w.includes(i))], pop = 22 * Math.sin(Math.PI * seg(t, rt, rt + .7)) * (1 - b), ox = Math.cos(am) * pop, oy = Math.sin(am) * pop;
    const pts = [[CX + ox, cy + oy], ...D.arcPts(CX + ox, cy + oy, R, a0, a0 + span * p, 40), [CX + ox, cy + oy]], c = mix(COL[i], done, b);
    g.save(); g.globalAlpha *= .95; const gr = g.createRadialGradient(CX - R * .2, cy - R * .3, 0, CX, cy, R * 1.1); gr.addColorStop(0, mix(c, '#FFF6E0', .35)); gr.addColorStop(1, mix(c, '#000000', .35)); g.fillStyle = gr; g.fill(D.toPath(pts, true)); g.restore();
    D.gline(g, pts, { w: 2.2, alpha: 1 - b * .75, closed: true });
    if (t >= rt && b < 1) D.glow(g, CX + Math.cos(am) * R * .6, cy + Math.sin(am) * R * .6, 160, C.glowCol, .25 * flash(t, rt, .8) * (1 - b));
    const q = R * [.56, .6, .66, .78][i];
    labels.push(() => plainText(g, ING[i], CX + ox + Math.cos(am) * q, cy + oy + Math.sin(am) * q + 10, { size: [32, 30, 23, 19][i], font: 'Josefin', weight: 600, color: DARK[i] ? '#3A1426' : C.ivory, track: i < 2 ? 3 : 0, alpha: ss(seg(t, WEDGE[i] + .2, WEDGE[i] + .5)) * (1 - b), shadow: !DARK[i] }));
  });
  labels.forEach(f => f());
  // the foam closes the ring once it is all one drink
  if (b > 0) { g.save(); g.globalAlpha *= b; g.lineWidth = 30; g.strokeStyle = CREMA; g.beginPath(); g.arc(CX, cy, R - 14, 0, TAU); g.stroke(); for (let i = 0; i < 160; i++) { const an = D.hash(i * 1.9) * TAU, q = R - 14 + (D.hash(i * 5.1) - .5) * 26; g.beginPath(); g.arc(CX + Math.cos(an) * q, cy + Math.sin(an) * q, 1.5 + 3 * D.hash(i * 3), 0, TAU); g.fillStyle = D.hash(i) > .5 ? rgba('#FFF4DC', .7) : rgba('#8A5426', .5); g.fill(); } D.gline(g, D.arcPts(CX, cy, R, 0, TAU, 96), { w: 2.4 }); g.restore(); }
  const place = [[mids[1], 'right', 64], [(mids[2] * 10 + mids[3] * 5) / 15, 'right', 12], [mids[0], 'left', 14]];
  ROLE.forEach((rt, i) => {
    const ra = ss(seg(t, rt - .05, rt + .3)) * (1 - ss(seg(t, BLEND[0], BLEND[0] + .4))), [an, al, dy] = place[i], rr = R + (i === 1 ? 40 : 42);
    goldWord(g, ROLE_LBL[i], CX + Math.cos(an) * rr, cy + Math.sin(an) * rr + dy, 42, ra, 'Italiana', al);
  });
  g.restore();
  const tp = back(seg(t, TAV - .3, TAV + .15));
  if (tp > 0) T.floorMedallion(g, '27%', CX, cy, 130 * clamp(tp, 0, 1.2), { sub: 'ALCOOL', lit: flash(t, TAV, .9) + .3 });
  ['Corsé', 'Complexe', 'Gourmand'].forEach((w, i) => goldWord(g, w, CX + [-350, -61, 289][i], 1440, 58, ss(seg(t, TASTE[i] - .05, TASTE[i] + .3))));
  [-230, 108].forEach((dx, i) => { const a = ss(seg(t, TASTE[i + 1] - .05, TASTE[i + 1] + .3)); if (a > 0) D.sparkle(g, CX + dx, 1420, 8, { glow: .3, alpha: a }); });
  chapter(g, t, 'Équilibre', '30 · 25 · 10 · 5', SC[I] + .2);
}

// ---------- the film ----------
const ACT2 = [pasvrai, category, type, glassware, technique, mousse, balance], LAST = ACT2.length - 1;
function act1(g, t) {
  if (t < CUT_C + .35 && t < CUT_C - .2) cross(g, t, CUT_B, london, bar, 'bar');
  else if (t < CUT_D - .2) cross(g, t, CUT_C, bar, legende, 'leg');
  else cross(g, t, CUT_D, legende, naissance, 'nai');
}
export function renderFilm(g, t) {
  if (t < 3.05) ident(g, t, seg(t, .1, 2.9));
  else if (t < 3.75) { opening(g, t); const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, seg(t, 3.05, 3.75)); }
  else if (t < DOORS_A[1]) { opening(g, t); doorLeaves(g, seg(t, DOORS_A[0], DOORS_A[1] - .02)); }
  else if (t < SC[0]) { act1(g, t); doorLeaves(g, Math.max(1 - seg(t, DOORS_A[1], DOORS_A[1] + .45), seg(t, SC[0] - .35, SC[0] - .05))); }
  else if (t < CLOSE[0]) {
    let i = 0; while (i < LAST && t >= SC[i + 1]) i++;
    ACT2[i](g, t);
    const open = 1 - seg(t, SC[i] + .05, SC[i] + .5);
    const shut = i < LAST ? seg(t, SC[i + 1] - .35, SC[i + 1] - .05) : 0;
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
  on('ml', '30 55 65 70 ml', 4.5, 11.6, [780, 880, 960, 1260]);
  on('title1', 'Espresso Martini', TITLE + .9, DOORS_A[0], [120, 210, 960, 390]);
  on('london', 'LONDON', 17.75, CUT_B - .15, [100, 200, 980, 460]);
  on('y1983', '1983', Y1983 + .3, CUT_B - .15, [440, 520, 640, 720]);
  on('soho', 'Soho Brasserie', SOHO - .75, CUT_B - .15, [200, 1280, 880, 1440], true);   // the subtitle's own words
  on('dick', 'Dick Bradsell LE BARMAN', DICK + .2, CUT_C - .1, [160, 220, 920, 410]);
  on('leg', 'La légende', CUT_C + .8, CUT_D - .1, [220, 190, 860, 350]);
  on('bott', 'VODKA', GRAB, SC[0] - .35, [120, 960, 310, 1100]);
  on('old', 'Vodka Espresso', OLDN - .1, NEWN, [200, 300, 880, 410], true);              // the subtitle's own words
  on('new', 'Espresso Martini', NEWN + .3, SC[0] - .35, [200, 300, 880, 410], true);     // the title already read at 13–16 s
  on('vrai', 'Un vrai Martini ?', SC[0] + .9, SC[1] - .35, [160, 220, 920, 380]);
  on('stem', 'LE VERRE À PIED', STEM + .2, SC[1] - .35, [330, 1130, 750, 1180], true);   // the voice's own words
  on('cat', 'Short drink CATÉGORIE', SC[1] + 1.4, SC[2] - .35, [250, 220, 830, 380]);
  on('ml70', '70 ml', SEVENTY + .3, SC[2] - .35, [380, 1150, 700, 1350]);
  on('cl10', '10 cl', 47.7, SC[2] - .35, [600, 500, 760, 560]);
  on('type', 'After dinner TYPE', SC[2] + 1.2, SC[3] - .35, [240, 220, 840, 380]);
  on('repas', 'Après le repas', REPAS, SC[3] - .35, [220, 1350, 860, 1460]);
  on('coupe', 'Coupe VERRE', SC[3] + 1.5, SC[4] - .35, [330, 220, 750, 380]);
  on('pied', 'À PIED ÉVASÉ', EVASE + .3, SC[4] - .35, [150, 680, 940, 1200], true);
  on('cap2', '15 – 20 cl', 57.6, SC[4] - .35, [660, 1080, 970, 1170]);
  on('noice', 'SANS GLACE', NOICE + .3, SC[4] - .35, [380, 1520, 700, 1565], true);
  on('shaker', 'Le shaker TECHNIQUE', SC[4] + 1.65, SC[5] - .35, [280, 220, 800, 380]);
  STEP.forEach((s, i) => on('step' + i, STEP_LBL[i], s + .25, i < 5 ? STEP[i + 1] : SC[5] - .35, [200, 1470, 880, 1510], true));
  on('mousse', 'La mousse LE SECRET', SC[5] + 1.3, SC[6] - .35, [260, 220, 820, 380]);
  on('creme', 'LA CRÈME LA GLACE', GLACE - .05, 82.3, [100, 750, 980, 790], true);       // the subtitle's own words
  on('equil', 'Équilibre 30 · 25 · 10 · 5', SC[6] + 1.5, CLOSE[0], [250, 220, 830, 380]);
  on('ing', 'VODKA ESPRESSO LIQUEUR SIROP', WEDGE[3] + .4, BLEND[0] + .2, [285, 675, 795, 1185]);
  ROLE.forEach((s, i) => on('role' + i, ROLE_LBL[i], s + .3, BLEND[0] + .2, [40, 560, 1040, 1380], i === 2));
  on('taste', 'Corsé Complexe Gourmand', TASTE[2] + .3, CLOSE[0], [100, 1380, 980, 1460], true);
  on('tav', '27% ALCOOL', TAV, CLOSE[0], [410, 800, 670, 1060]);
  on('word', 'Knowtail L’ATELIER DU BARMAN', CLOSE[1], DUR, [200, 1210, 880, 1520]);
  on('health', 'L’abus d’alcool est dangereux pour la santé, à consommer avec modération.', OUTRO[1], DUR, [200, 1615, 880, 1685], true);
  return o;
}

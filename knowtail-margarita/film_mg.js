// Knowtail Deco · « Margarita » (1080×1920, 24 fps, 97 s).
// The voice-over is the full ElevenLabs take (voix/vo-elevenlabs.mp3), cut into 14 lines (voix/L*.wav) placed at
// voix/starts.json. Every beat below sits on a word of those lines (voix/film_words.json, film time).
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import * as B from './engine/bulbs.js';
import { K, ground } from './knowtail.js';
import { coupe } from './glass.js';
const { C, seg, ss, eo, eio, ei, back, lerp, clamp, mix, rgba, TAU } = D;

export const W = 1080, H = 1920, DUR = 96.7;
const CX = W / 2;
const MG = '#E4E7A8';                       // the app's colour for the drink
const TEQ = '#F2EBD0', TRI = '#F0CE8C', LIMEJ = '#CBE27A', AGA = '#4E8C7C', AGA_L = '#8CC4A8', SUN = '#E59A12';

// ---------- subtitles: [first word time, text]; each card ends just before the next, the last of a line just after its speech ----------
const LINES = [
  [9.16, [[3.60, 'Quarante millilitres de tequila.'], [5.29, 'Vingt de triple sec.'], [6.67, 'Dix de citron vert.'], [7.67, 'Et un bord de sel fin.']]],
  [13.99, [[10.10, 'La Margarita…'], [11.36, 'le cocktail à la tequila'], [12.48, 'le plus célèbre du monde.']]],
  [25.30, [[14.78, 'La légende nous emmène au Mexique,'], [16.28, 'près de Tijuana, vers 1938.'], [18.82, 'Le barman Carlos Herrera'], [20.08, 'l’aurait créée pour une danseuse,'], [21.68, 'Marjorie King,'], [22.72, 'qui ne supportait qu’un seul alcool :'], [24.64, 'la tequila.']]],
  [33.69, [[26.23, 'Autre piste : son nom.'], [27.85, 'En espagnol, margarita'], [29.13, 'veut dire marguerite.'], [30.35, 'En anglais, daisy…'], [32.01, 'le nom d’une vieille famille'], [33.03, 'de cocktails.']]],
  [42.59, [[34.00, 'Une chose est sûre :'], [35.06, 'la recette circule sous plusieurs noms'], [36.62, 'dès la fin des années trente.'], [38.02, 'Et c’est en 1953'], [39.02, 'que « Margarita » est publié,'], [41.10, 'puis adopté aux États-Unis.']]],
  [47.95, [[43.65, 'Sa catégorie : short drink.'], [45.41, 'Soixante-dix millilitres,'], [46.43, 'sous la barre des dix centilitres.']]],
  [51.83, [[48.57, 'Son type : all day.'], [50.09, 'À boire à n’importe quel moment'], [51.29, 'de la journée.']]],
  [57.59, [[52.82, 'Son verre : la coupe.'], [54.32, 'Un verre à pied évasé,'], [55.50, 'pour les cocktails frappés'], [56.58, 'servis sans glace.']]],
  [62.60, [[58.50, 'Sa technique : le shaker.'], [60.34, 'On mire la coupe,'], [61.04, 'et on givre le bord au sel fin.']]],
  [67.35, [[62.80, 'On remplit de glace'], [63.72, 'la coupe et la grande timbale,'], [65.34, 'et on rafraîchit le verre'], [66.42, 'à la cuillère de bar.']]],
  [75.26, [[67.86, 'On verse les ingrédients'], [68.78, 'dans la petite timbale.'], [70.08, 'On retire la glace du verre,'], [71.54, 'on égoutte la grande timbale…'], [72.96, 'puis on frappe,'], [73.66, 'et on passe dans le verre rafraîchi.']]],
  [83.31, [[76.15, 'Son équilibre :'], [77.21, 'la force de la tequila,'], [78.59, 'la douceur du triple sec,'], [80.11, 'l’acidité du citron vert.'], [81.37, 'Et le sel, qui réveille le tout.']]],
  [88.82, [[83.76, 'Le résultat : un cocktail'], [85.08, 'puissant, acidulé et frais,'], [87.34, 'à trente-quatre pour cent d’alcool.']]],
];
export const SUBS = LINES.flatMap(([end, cards]) => cards.map(([a, x], i) => [a, +(i < cards.length - 1 ? cards[i + 1][0] - .06 : end + .05).toFixed(2), x]));

// ---------- beats (film time, on the words) ----------
const POUR = [[4.40, 5.20], [5.70, 6.40], [7.00, 7.60]];         // tequila, triple sec, citron vert
const VOL = [40, 20, 10], ML = ['40', '60', '70'], POUR_COL = [TEQ, TRI, LIMEJ], STAGE_COL = [TEQ, '#F0E0A8', MG], STAGE_A = [.6, .8, .95];
const SALT = [8.20, 9.20], TITLE = 10.28, AGAVE = 12.18;
const DOORS_A = [14.15, 14.45];
const MEX_T = [0, 1, 2, 3, 4, 5, 6].map(i => 15.30 + i * .07), TIJ = 16.48, Y1938 = 17.44;
const CUT_B = 18.75, DANCE = 20.96, MARJ = 21.68, BOT = [22.45, 22.65, 22.85], NOPE = [23.42, 23.72], TEQ1 = 24.76;
const DOORS_B = [25.50, 25.80];
const NAME_T = [28.65, 29.51, 30.89], FAMILY = [32.47, 32.79, 33.05];
const CUT_C = 33.88, ALIAS = [35.14, 35.55, 35.96], CUT_D = 38.0, Y53_T = [38.40, 38.52, 38.64, 38.76], PUBLI = 39.66, USA = 41.46;
const SC = [43.30, 48.35, 52.50, 58.20, 75.95];                 // category | type | glassware | technique | balance
const CLOSE = [89.90, 90.40];
const SEVENTY = 45.41, LIMIT = 47.07;
const SPIN = [49.30, 50.70], HEURE = 50.09;
const PIED = 54.60, EVASE = 54.90, NOICE = 57.00;
// technique: one medallion per step of the app's method
const STEP = [60.44, 63.08, 65.56, 67.98, 70.18, 73.24];
const STEP_LBL = ['MIRER · GIVRER', 'GLACER', 'RAFRAÎCHIR', 'VERSER', 'RETIRER · ÉGOUTTER', 'FRAPPER · PASSER'];
const DIP = [61.10, 61.62, 62.30, 62.85], ICE_C = 63.60, ICE_T = 64.50, STIR = [65.56, 67.30];
const POUR2 = [[67.98, 68.36], [68.44, 68.76], [68.84, 69.10]], ICE_OUT = 70.30, DRAIN = 71.70, JOIN = 72.80, SHAKE = [73.24, 74.02], PASS = [74.16, 75.05];
// balance
const WEDGE = [76.50, 76.68, 76.86], FRAC = [40 / 70, 20 / 70, 10 / 70], ING = ['TEQUILA', 'TRIPLE SEC', 'CITRON'];
const ROLE = [77.29, 78.67, 80.29], ROLE_LBL = ['FORCE', 'DOUCEUR', 'ACIDITÉ'], SEL = 81.97;
const BLEND = [83.90, 84.90], TASTE = [85.08, 86.06, 86.80], TAV = 87.52;
const WORD = 91.07, TAG = 92.05, OUTRO = [92.3, 92.9], OUT = [95.1, 96.2];

export function events() {
  const ev = [], add = (t, type, o = {}) => ev.push({ t, type, ...o });
  add(0, 'jingle'); add(1.15, 'ting'); add(3.05, 'doors_open');
  POUR.forEach(([a, b], i) => { add(a, 'pour', { dur: b - a, i }); add(a + .02, 'bulb', { i, note: ['F5', 'A5', 'C6'][i], v: .32 }); });
  add(SALT[0], 'sugar'); add(SALT[1], 'sheen'); add(TITLE, 'title'); add(AGAVE, 'leaves');
  add(DOORS_A[0], 'doors_close'); add(DOORS_A[1], 'doors_open');
  MEX_T.forEach((t, i) => add(t, 'bulb', { i, note: ['C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'E6'][i], v: .4 }));
  add(Y1938 - .3, 'badge'); add(CUT_B - .1, 'whoosh2'); add(DANCE - .2, 'card'); add(MARJ, 'cap');
  BOT.forEach((t, i) => { add(t, 'row', { i }); add(t, 'glass_set'); });
  NOPE.forEach(t => add(t, 'strike')); add(TEQ1, 'chime');
  add(DOORS_B[0], 'doors_close'); add(DOORS_B[1], 'doors_open'); add(DOORS_B[0] - .05, 'fill', { i: 0 });
  add(26.6, 'leaves'); NAME_T.forEach((t, i) => add(t, 'bulb', { i, note: ['F5', 'A5', 'C6'][i], v: .4 }));
  FAMILY.forEach(t => add(t, 'clink'));
  add(CUT_C - .1, 'whoosh2'); ALIAS.forEach((t, i) => add(t, 'row', { i })); add(CUT_D - .1, 'whoosh2');
  Y53_T.forEach((t, i) => add(t, 'bulb', { i, note: ['F5', 'A5', 'C6', 'F6'][i], v: .42 }));
  add(39.1, 'book'); add(PUBLI, 'swap'); add(USA, 'chime');
  SC.forEach((b, i) => { add(b - .35, 'doors_close'); add(b + .05, 'doors_open'); add(b - .4, 'fill', { i: i + 1 }); });
  add(SEVENTY, 'bulb', { i: 0, note: 'A5', v: .4 }); add(LIMIT, 'limit');
  add(SPIN[0], 'clock', { dur: SPIN[1] - SPIN[0] }); add(SPIN[1], 'chime');
  add(SC[2] + .1, 'glass_set'); add(PIED, 'draw'); add(EVASE + .05, 'draw'); add(55.82, 'sheen'); add(NOICE, 'strike');
  STEP.forEach((t, i) => add(t, 'bulb', { i, note: ['C5', 'D5', 'F5', 'G5', 'A5', 'C6'][i], v: .42, step: true }));
  add(DIP[0], 'draw'); add(DIP[1], 'sugar'); add(DIP[3] - .35, 'glass_set');
  add(ICE_C, 'ice_drop'); add(ICE_T, 'ice_drop'); add(STIR[0], 'stir', { dur: STIR[1] - STIR[0] });
  POUR2.forEach(([a, b], i) => add(a, 'pour', { dur: b - a, i }));
  add(ICE_OUT, 'ice_out'); add(DRAIN, 'drain'); add(JOIN + .22, 'join'); add(SHAKE[0], 'shake', { dur: SHAKE[1] - SHAKE[0] }); add(PASS[0], 'pour', { dur: PASS[1] - PASS[0], i: 4 });
  WEDGE.forEach((t, i) => add(t, 'wedge', { i }));
  ROLE.forEach((t, i) => add(t, 'bulb', { i, note: ['A5', 'C6', 'E6'][i], v: .38 })); add(SEL, 'sugar'); add(SEL, 'chime');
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
function tin(g, cx, baseY, wTop, wBot, h, { rot = 0, fill = 0, color = MG, alpha = 1, inverted = false } = {}) {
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
// the salt rim: grains set all around the lip, turned on from a0 as p goes 0..1
function saltRim(g, cx, rimY, R, p = 1, a = 1) {
  if (p <= 0 || a <= 0) return;
  g.save(); g.globalAlpha *= a;
  const n = Math.round(R * 2.6), ry = R * .1, band = R * .085;
  for (const [w, al] of [[band * 1.1, .35], [band * .7, .6]]) {
    g.strokeStyle = rgba('#FFFFFF', al); g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
    g.ellipse(cx, rimY + band * .15, R, ry, 0, Math.PI * .5, Math.PI * .5 + TAU * p * .9999); g.stroke();
  }
  for (let i = 0; i < n; i++) {
    const f = D.hash(i * 1.7); if (f > p) continue;
    const an = Math.PI * .5 + f * TAU, front = Math.sin(an) > 0 ? 1 : .6;
    const x = cx + Math.cos(an) * R * (1 + (D.hash(i * 5.3) - .5) * .05), y = rimY + Math.sin(an) * ry + (D.hash(i * 3.1) - .35) * band * 1.5, s = R * (.012 + .016 * D.hash(i * 9.7));
    g.save(); g.translate(x, y); g.rotate(D.hash(i) * 3); g.fillStyle = rgba(D.hash(i * 2.2) > .3 ? '#FFFFFF' : '#D9CFC4', .95 * front); g.fillRect(-s, -s, 2 * s, 2 * s); g.restore();
  }
  g.restore();
}
const margarita = (g, x, rimY, R, o = {}) => { const { salt = 1, ...r } = o; const q = coupe(g, x, rimY, R, { color: MG, level: .82, zest: false, bubbles: 3, ...r }); saltRim(g, x, rimY, R, salt); return q; };
function agave(g, x, y, s, a = 1, k = 1) {   // a rosette of pointed leaves; k opens it
  if (a <= 0 || k <= 0) return;
  g.save(); g.globalAlpha *= a;
  const L = [-1.38, 1.38, -1.12, 1.12, -.84, .84, -.56, .56, -.28, .28, 0];
  L.forEach((an, i) => {
    const r = s * (1 - .16 * Math.abs(an)) * k, w = s * .13, A = an * lerp(.3, 1, k);
    const tx = x + Math.sin(A) * r, ty = y - Math.cos(A) * r, nx = Math.cos(A) * w, ny = Math.sin(A) * w, mx = lerp(x, tx, .4), my = lerp(y, ty, .4);
    const pts = [[x - nx * .5, y - ny * .5], [mx - nx, my - ny], [tx, ty], [mx + nx, my + ny], [x + nx * .5, y + ny * .5]];
    D.airbrush(g, pts, { base: i % 4 < 2 ? AGA : mix(AGA, AGA_L, .45), dir: -2.3, rim: 1 }); D.gline(g, pts, { w: 1.2, alpha: .7 });
    D.gline(g, [[mx, my], [lerp(mx, tx, .85), lerp(my, ty, .85)]], { w: 1, alpha: .4 });
  });
  g.restore();
}
function cactus(g, x, base, h, a = 1) {
  g.save(); g.globalAlpha *= a; g.lineCap = 'round'; g.lineJoin = 'round';
  const w = h * .15, P = [[[x, base], [x, base - h]], [[x, base - h * .38], [x - h * .26, base - h * .38], [x - h * .26, base - h * .7]], [[x, base - h * .52], [x + h * .24, base - h * .52], [x + h * .24, base - h * .84]]];
  for (const [col, k] of [[C.gold1, 1.18], ['#274E46', 1]]) for (const [i, p] of P.entries()) {
    g.strokeStyle = col; g.lineWidth = w * (i ? .72 : 1) * k + (k > 1 ? 1 : 0); g.beginPath(); p.forEach(([a1, b1], j) => j ? g.lineTo(a1, b1) : g.moveTo(a1, b1)); g.stroke();
  }
  for (const d of [-.22, .22]) D.gline(g, [[x + w * d, base], [x + w * d, base - h]], { w: 1, alpha: .5 });
  g.restore();
}
function marguerite(g, x, y, r, k, rot = 0, a = 1) {   // white petals opening one by one round a gold heart
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  const n = 18;
  for (const [ring, sc] of [[0, 1], [1, .8]]) for (let i = 0; i < n; i++) {
    const p = back(clamp(k * (n + 6) / 6 - i / 6 - ring * .3), 1.3); if (p <= 0) continue;
    g.save(); g.rotate((i + ring * .5) * TAU / n); const L = r * sc * p;
    g.beginPath(); g.moveTo(0, -r * .18); g.bezierCurveTo(-r * .15, -L * .5, -r * .13, -L, 0, -L); g.bezierCurveTo(r * .13, -L, r * .15, -L * .5, 0, -r * .18);
    const gr = g.createLinearGradient(0, -r * .2, 0, -L); gr.addColorStop(0, '#D9B9BE'); gr.addColorStop(.5, '#FBF3EE'); gr.addColorStop(1, '#FFFFFF');
    g.fillStyle = gr; g.fill(); g.strokeStyle = rgba(C.gold1, .8); g.lineWidth = 1.4; g.stroke(); g.restore();
  }
  const c = r * .25, gr = g.createRadialGradient(-c * .3, -c * .3, 0, 0, 0, c); gr.addColorStop(0, '#FFE08A'); gr.addColorStop(1, '#C98A12');
  g.beginPath(); g.arc(0, 0, c, 0, TAU); g.fillStyle = gr; g.fill(); D.gline(g, D.arcPts(0, 0, c, 0, TAU, 40), { w: 2 });
  for (let i = 0; i < 40; i++) { const q = Math.sqrt(i / 40) * c * .85, an = i * 2.4; g.beginPath(); g.arc(Math.cos(an) * q, Math.sin(an) * q, r * .012, 0, TAU); g.fillStyle = rgba('#7A4A08', .8); g.fill(); }
  g.restore();
}
// the dancer: a generic gold Art Deco statuette, her skirt an open fan
function dancer(g, x, base, s, t, a) {
  if (a <= 0) return;
  const sw = Math.sin(t * 2.6), P = (u, v) => [x + u * s, base + v * s];
  g.save(); g.globalAlpha *= a;
  for (const [w, h, y] of [[250, 34, 0], [190, 30, -34], [130, 26, -64]]) { const p = [P(-w / 2, y), P(w / 2, y), P(w / 2, y - h), P(-w / 2, y - h)]; D.airbrush(g, p, { base: K.accentD, dir: -2.3 }); D.gline(g, p, { w: 1.8, closed: true }); }
  g.lineJoin = 'round'; g.lineCap = 'round';
  const tube = (pts, w0, w1) => {   // a tapered limb along a smooth curve
    const [p0, p1, p2] = pts, L = [], R = [];
    for (let i = 0; i <= 24; i++) {
      const k = i / 24, q = 1 - k, X = q * q * p0[0] + 2 * q * k * p1[0] + k * k * p2[0], Y = q * q * p0[1] + 2 * q * k * p1[1] + k * k * p2[1];
      const dx = 2 * q * (p1[0] - p0[0]) + 2 * k * (p2[0] - p1[0]), dy = 2 * q * (p1[1] - p0[1]) + 2 * k * (p2[1] - p1[1]), l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, k) / 2;
      L.push(P(X - dy / l * w, Y + dx / l * w)); R.unshift(P(X + dy / l * w, Y - dx / l * w));
    }
    const p = [...L, ...R]; D.airbrush(g, p, { base: '#CDA868', dir: -2.3 }); D.gline(g, p, { w: 1.3, closed: true, alpha: .8 });
  };
  tube([[0, -400], [14, -230], [0, -92]], 44, 15);                           // standing leg, on the toe
  tube([[6, -400], [150, -330], [120 + 8 * sw, -200]], 44, 14);              // the other, bent
  const [wx, wy] = P(0, -470);
  D.fan(g, wx, wy, 205 * s, { a0: .13 * Math.PI + sw * .05, a1: .87 * Math.PI + sw * .05, ribs: 13, fill: K.accentL, ring: .25 });
  tube([[-34, -590], [-170, -640], [-150, -770 + 10 * sw]], 22, 10);         // raised arm
  tube([[34, -590], [150, -560], [215, -640 - 10 * sw]], 22, 10);            // the other, held out
  const bod = [P(-26, -455), P(-32, -530), P(-46, -596), P(-16, -612), P(16, -612), P(46, -596), P(32, -530), P(26, -455)];
  D.airbrush(g, bod, { base: K.accent, dir: -2.3 }); D.gline(g, bod, { w: 1.8, closed: true });
  D.gline(g, [P(-29, -470), P(29, -470)], { w: 4 });
  tube([[0, -606], [2, -625], [4, -646]], 20, 18);
  const [hx, hy] = P(8, -676), hr = 33 * s;
  g.beginPath(); g.ellipse(hx, hy, hr * .84, hr, .12, 0, TAU); g.fillStyle = '#D9B576'; g.fill();
  g.beginPath(); g.ellipse(hx - hr * .16, hy - hr * .18, hr * 1.02, hr, .12, Math.PI * .72, Math.PI * 1.98); g.closePath(); g.fillStyle = '#2A0A16'; g.fill();   // the bob
  D.gline(g, [[hx - hr * .95, hy - hr * .1], [hx + hr * .85, hy - hr * .45]], { w: 4.5 });
  D.fan(g, hx - hr * .4, hy - hr * .8, 46 * s, { a0: Math.PI * 1.22, a1: Math.PI * 1.66, ribs: 5, fill: C.gold1, ring: .3 });
  g.restore();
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

// ---------- 2 · the recipe, poured, then the salt ----------
function pourMix(t) {
  let ml = 0, col = STAGE_COL[0], a = STAGE_A[0];
  POUR.forEach(([s, e], i) => { const p = ss(seg(t, s, e)); ml += p * VOL[i]; if (p > 0 && i) { col = mix(STAGE_COL[i - 1], STAGE_COL[i], p); a = lerp(STAGE_A[i - 1], STAGE_A[i], p); } });
  return { lvl: ml / 70, col, a };
}
function opening(g, t) {
  bg(g);
  g.save();
  zoom(g, CX, 1150, lerp(1.0, 1.06, ss(seg(t, 3.3, 14.4))));
  D.sunburst(g, CX, 1180, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(C.gold1, .06) });
  D.chevrons(g, 0, W, 1520, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .35) });
  D.archFrame(g, CX, 1500, 820, 1160, { rings: 3, gap: 14, steps: 3, crown: 'round', fill: rgba(C.ink, .7) });
  D.gline(g, [[CX - 330, 1480], [CX + 330, 1480]], { w: 3 }); D.gline(g, [[CX - 300, 1492], [CX + 300, 1492]], { w: 1.2 });
  const rimY = 860, R = 290, full = .82, pm = pourMix(t), lvl = pm.lvl * full, lift = ss(seg(t, 3.4, 4.0));
  // two agaves open on « tequila »
  const ag = back(seg(t, AGAVE - .15, AGAVE + .6), 1.2);
  if (ag > 0) { agave(g, CX - 265, 1474, 200, 1, ag); agave(g, CX + 265, 1474, 200, 1, ag); }
  stream(g, t, POUR, POUR_COL, CX - 40, 480, coupeLevelY(rimY, R, Math.max(lvl, .05)) - 4);
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  g.save(); g.globalAlpha *= lerp(.6, 1, pm.a); coupe(g, CX, rimY, R, { color: pm.col, level: lvl, zest: false, bubbles: 0, t }); g.restore();
  const sp = eio(seg(t, SALT[0], SALT[1])); saltRim(g, CX, rimY, R, sp);
  g.restore();
  if (sp > 0 && sp < 1) {   // the salt falls at the moving point of the rim
    const an = Math.PI * .5 + sp * TAU, x = CX + Math.cos(an) * R, y = rimY + Math.sin(an) * R * .1;
    for (let i = 0; i < 26; i++) { const ph = (t * 2.2 + D.hash(i * 3.1)) % 1; g.fillStyle = rgba('#FFFFFF', .9 * Math.sin(ph * Math.PI)); g.fillRect(x + (D.hash(i * 7.7) - .5) * 60 * (1 - ph * .6), y - 170 * (1 - ph), 5, 5); }
    D.glow(g, x, y, 90, '#ffffff', .3);
  }
  if (t > SALT[1] - .1 && t < SALT[1] + .4) D.sparkle(g, CX + 200, rimY - 26, 34 * Math.sin(seg(t, SALT[1] - .1, SALT[1] + .4) * Math.PI));
  const ga = lift * (1 - ss(seg(t, 9.3, 9.7)));
  ML.forEach((ml, i) => {
    const y = 1160 - i * 100, s = POUR[i][0], on = t >= s ? (t < s + .18 ? 1.6 - (t - s) / .18 * .6 : 1) : 0, x = CX + 268;
    D.gline(g, [[x - 28, y], [x - 10, y]], { w: 1.6, alpha: ga });
    g.save(); g.globalAlpha *= ga;
    if (on > 0) D.glow(g, x + 10, y, 46, C.bulb, .45 * Math.min(1, on));
    g.beginPath(); g.arc(x + 10, y, 11, 0, TAU); g.fillStyle = on > 0 ? mix(C.bulb, '#ffffff', clamp(on - 1, 0, .6)) : '#2a1a12'; g.fill();
    g.strokeStyle = C.gold2; g.lineWidth = 2; g.stroke(); g.restore();
    T.goldText(g, ml, x + 64, y + 13, { size: 36, font: 'Italiana', alpha: ga * (on > 0 ? 1 : .45), shadow: false });
  });
  T.goldText(g, 'ml', CX + 332, 1225, { size: 26, font: 'Josefin', weight: 600, alpha: ga * .7, shadow: false });
  g.restore();
  T.titleBar(g, 'Margarita', CX, 300, { p: seg(t, TITLE - .1, TITLE + 1.1), size: 120, track: 2, sheen: lerp(-.2, 1.2, seg(t, 12.4, 13.4)), wings: false, pad: 64 });
}

// ---------- 3 · the legend: near Tijuana, about 1938; Carlos Herrera and Marjorie King ----------
let MSIGN = null;
function mexico(g, t) {
  bg(g);
  const base = 1200, a = ss(seg(t, DOORS_A[1], DOORS_A[1] + 1));
  D.sunburst(g, CX, 1080, { rays: 60, r0: 0, r1: 1700, mode: 'wedges', colorA: rgba(SUN, .10) });
  const sky = g.createLinearGradient(0, 600, 0, base); sky.addColorStop(0, rgba(SUN, 0)); sky.addColorStop(1, rgba('#E8741C', .38)); g.fillStyle = sky; g.fillRect(0, 600, W, base - 600);
  // the setting sun, banded
  const sy = lerp(980, 1010, seg(t, 14.4, 19.2));
  D.glow(g, CX, sy, 420, SUN, .3 * a);
  g.save(); g.globalAlpha *= a; g.beginPath(); g.arc(CX, sy, 190, 0, TAU); const sg = g.createLinearGradient(0, sy - 190, 0, sy + 190); sg.addColorStop(0, '#FFD98A'); sg.addColorStop(1, '#D9561E'); g.fillStyle = sg; g.fill();
  D.gline(g, D.arcPts(CX, sy, 190, 0, TAU, 80), { w: 2 }); g.restore();
  // stepped mesas and peaks
  const ridge = (pts, col) => { D.airbrush(g, pts, { base: col, dir: -2.3, rim: 1.4, alpha: a }); D.gline(g, pts, { w: 1.2, alpha: .6 * a }); };
  ridge([[-20, base], [-20, 990], [90, 930], [170, 1000], [290, 890], [400, 1040], [520, 1110], [560, base]], '#5A1C34');
  ridge([[W + 20, base], [W + 20, 960], [1000, 960], [1000, 920], [800, 920], [800, 970], [760, 970], [740, 1060], [640, 1120], [560, base]], '#4A162C');
  ridge([[-20, base + 60], [-20, 1130], [200, 1090], [430, 1160], [700, 1110], [900, 1150], [W + 20, 1090], [W + 20, base + 60]], '#2E0E1E');
  cactus(g, 150, 1215, 250, a); cactus(g, 960, 1205, 200, a);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6 + r; i++) agave(g, (i + (r ? 0 : .5)) * W / (6), 1236 + r * 50, 80 + r * 26, a, ss(seg(t, 14.6 + i * .06 + r * .15, 15.3 + i * .06 + r * .15)));
  MSIGN = MSIGN || B.buildSign('MEXIQUE', { size: 200, spacing: 18 });
  const s = 900 / MSIGN.w; B.drawSign(g, MSIGN, CX - MSIGN.w * s / 2, 210, s, { lit: B.litSequence(t, MEX_T, { chaseFrom: 16.4, chaseSpeed: 12 }) });
  const bp = seg(t, Y1938 - .45, Y1938 + .3); if (bp > 0) T.yearBadge(g, '1938', CX, 640, 96, { p: bp });
  D.gline(g, [[60, 1490], [W - 60, 1490]], { w: 3 }); D.gline(g, [[90, 1504], [W - 90, 1504]], { w: 1.2 });
  D.fishScale(g, 60, 1510, W - 120, 220, 26, { stroke: rgba(C.gold1, .25), fillA: C.panelB, fillB: C.panelA });
  T.titleBar(g, 'Tijuana', CX, 1370, { p: seg(t, TIJ - .5, TIJ + .5), size: 84, track: 2, sub: 'LA LÉGENDE', subSize: 24, sheen: .45, wings: false, pad: 56 });
}
function herrera(g, t) {
  stage(g, { tint: SUN, a: .07 });
  T.titleBar(g, 'Carlos Herrera', CX, 310, { p: seg(t, CUT_B, CUT_B + 1.0), size: 92, track: 2, sub: 'LE BARMAN', subSize: 26, sheen: .45, wings: false, pad: 60 });
  const lift = ss(seg(t, CUT_B, CUT_B + .6)), da = ss(seg(t, DANCE - .25, DANCE + .35));
  // his cocktail: centre stage, then it steps aside for her
  const mv = eio(seg(t, DANCE - .4, DANCE + .3)), gx = lerp(CX, 775, mv), rimY = lerp(780, 590, mv), R = lerp(210, 118, mv), foot = rimY + R * 1.84 + R * .12;
  D.gline(g, [[gx - R * 1.5, foot + 4], [gx + R * 1.5, foot + 4]], { w: 3, alpha: lift });
  g.save(); g.globalAlpha *= lift; margarita(g, gx, rimY, R, { t }); g.restore();
  if (da > 0) {
    D.beam(g, 300, 420, Math.PI / 2, 1000, 420, .16 * da);
    dancer(g, 290, 1330, 1.0, t, da);
    goldWord(g, 'Marjorie King', 300, 1440, 66, ss(seg(t, MARJ - .1, MARJ + .25)), 'DMSerif');
  }
  const sh = ss(seg(t, BOT[0] - .3, BOT[0]));
  D.gline(g, [[590, 1334], [1000, 1334]], { w: 3, alpha: sh }); D.gline(g, [[610, 1346], [980, 1346]], { w: 1.2, alpha: sh });
  [['GIN', '#4E6E74', 650], ['RHUM', '#6A3418', 940], ['TEQUILA', '#C99A3A', 795]].forEach(([l, col, x], i) => {
    const a = ss(seg(t, BOT[i] - .1, BOT[i] + .2)), n = i < 2 ? ss(seg(t, NOPE[i], NOPE[i] + .3)) : 0, up = i === 2 ? ss(seg(t, TEQ1 - .15, TEQ1 + .25)) : 0;
    g.save(); if (i === 2) { g.translate(x, 1328); g.scale(1 + .1 * up, 1 + .1 * up); g.translate(-x, -1328); }
    bottle(g, x, 1328, 325, l, col, { a: a * (1 - .62 * n), lit: up }); g.restore();
    if (n > 0) strike(g, x - 58, 1030, x + 58, 1310, eo(seg(t, NOPE[i], NOPE[i] + .25)), 7);
  });
  if (t > TEQ1 && t < TEQ1 + .5) D.sparkle(g, 850, 960, 34 * Math.sin(seg(t, TEQ1, TEQ1 + .5) * Math.PI));
}
function cross(g, t, cut, A, Bf, key) {
  const x = ss(seg(t, cut - .2, cut + .35));
  if (x < 1) A(g, t);
  if (x > 0) { const [c, h] = layer(key); Bf(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); }
}

// ---------- 4 · the other lead: a name; margarita, marguerite, daisy ----------
function nom(g, t) {
  stage(g, { tint: K.coupe, a: .07 });
  chapter(g, t, 'Son nom', 'L’AUTRE PISTE', 26.2);
  D.glow(g, CX, 780, 420, C.glowCol, .12);
  D.sunburst(g, CX, 780, { rays: 48, r0: 285, r1: 285 + 130 * eo(seg(t, 26.4, 27.6)), mode: 'lines', w: 1.4, alpha: .5 });
  const pl = 1 + .04 * NAME_T.reduce((s, x) => s + flash(t, x, .5), 0);
  marguerite(g, CX, 780, 255 * pl, seg(t, 26.1, 28.9), .12 * Math.sin(t * .8));
  [['ESPAGNOL', 'Margarita', 205], ['FRANÇAIS', 'Marguerite', CX], ['ANGLAIS', 'Daisy', 875]].forEach(([l, w, x], i) => {
    const a = ss(seg(t, NAME_T[i] - .2, NAME_T[i] + .15));
    if (t >= NAME_T[i]) D.glow(g, x, 1150, 170, C.glowCol, .3 * flash(t, NAME_T[i], .8));
    goldWord(g, w, x, 1165, 58, a, 'DMSerif'); plainText(g, l, x, 1212, { size: 25, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: a });
  });
  // the daisies: an old family of cocktails
  const fa = ss(seg(t, FAMILY[0] - .4, FAMILY[0])); D.gline(g, [[170, 1512], [W - 170, 1512]], { w: 3, alpha: fa });
  [['#E8A08C', 290], [MG, CX], ['#E0B04A', 790]].forEach(([col, x], i) => {
    const k = back(seg(t, FAMILY[i] - .25, FAMILY[i] + .15), 1.3); if (k <= .001) return;
    g.save(); g.globalAlpha *= clamp(k); g.translate(0, (1 - k) * 50); coupe(g, x, 1290, 112, { color: col, level: .8, zest: false, bubbles: 3, t }); g.restore();
  });
}

// ---------- 5 · what is sure: several names at the end of the 1930s; 1953 ----------
function alias(g, t) {
  stage(g);
  T.titleBar(g, 'Fin des années 30', CX, 300, { p: seg(t, 34.0, 35.1), size: 88, track: 1, sheen: .45, wings: false, pad: 56 });
  const lift = ss(seg(t, CUT_C, CUT_C + .5));
  g.save(); g.globalAlpha *= lift; margarita(g, CX, 640, 200, { t }); g.restore();
  ALIAS.forEach((s, i) => {
    const k = back(seg(t, s - .1, s + .25), 1.3); if (k <= .001) return;
    const x = CX + (i - 1) * 320, y = 1240, f = flash(t, s, .6);
    g.save(); g.globalAlpha *= clamp(k); g.translate(x, y); g.scale(k, k);
    const p = D.rectPts(-140, -75, 280, 150); g.fillStyle = rgba(C.panelB, .9); g.fill(D.toPath(p, true)); D.gline(g, p, { w: 2.2 }); D.gline(g, D.rectPts(-128, -63, 256, 126), { w: 1 });
    D.glow(g, 0, 0, 160, C.glowCol, .35 * f); goldWord(g, '?', 0, 36, 110, 1, 'DMSerif'); g.restore();
    D.gline(g, [[x, y - 75 * k], [lerp(x, CX, .4), 1090]], { w: 1.4, alpha: .6 * clamp(k) });
  });
}
let YSIGN = null;
function y1953(g, t) {
  stage(g, { tint: C.emerald, a: .1 });
  YSIGN = YSIGN || B.buildSign('1953', { size: 240, spacing: 19 });
  const s = 640 / YSIGN.w; B.drawSign(g, YSIGN, CX - YSIGN.w * s / 2, 170, s, { lit: B.litSequence(t, Y53_T, { chaseFrom: 39.6, chaseSpeed: 10 }) });
  const k = back(seg(t, 38.9, 39.4), 1.3), by = 930;
  if (k > .001) {   // the printed page
    const bw = 560, bh = 740;
    g.save(); g.globalAlpha *= clamp(k); g.translate(CX, by); g.scale(k, k); g.translate(-CX, -by);
    D.glow(g, CX, by, 460, '#000000', .5);
    const p = D.rectPts(CX - bw / 2, by - bh / 2, bw, bh), gr = g.createLinearGradient(CX - bw / 2, 0, CX + bw / 2, 0); gr.addColorStop(0, '#3E0C1F'); gr.addColorStop(.5, '#6A1A36'); gr.addColorStop(1, '#2E0816');
    g.fillStyle = gr; g.fill(D.toPath(p, true)); D.gline(g, p, { w: 2.4 }); D.gline(g, D.rectPts(CX - bw / 2 + 22, by - bh / 2 + 22, bw - 44, bh - 44), { w: 1.2 });
    margarita(g, CX, by - 270, 150, { t, bubbles: 0 });
    const pa = ss(seg(t, PUBLI - .3, PUBLI + .1)); if (t >= PUBLI) D.glow(g, CX, by + 130, 260, C.glowCol, .4 * flash(t, PUBLI, .9));
    goldWord(g, 'Margarita', CX, by + 160, 104, pa, 'DMSerif');
    for (let i = 0; i < 4; i++) D.gline(g, [[CX - 190 + (i === 3 ? 70 : 0), by + 215 + i * 28], [CX + 190 - (i === 3 ? 70 : 0), by + 215 + i * 28]], { w: 2, alpha: .55 * ss(seg(t, 40.2 + i * .1, 40.5 + i * .1)) });
    g.restore();
  }
  const ua = ss(seg(t, USA - .15, USA + .2));
  if (ua > 0) {
    for (let i = 0; i < 7; i++) { const q = back(seg(t, USA + i * .06, USA + .3 + i * .06)); if (q > 0) D.drawShape(g, D.starPts(CX + (i - 3) * 84, 1400, 26 * q, .42, -Math.PI / 2, 5), { fill: C.gold1 }); }
    plainText(g, 'ADOPTÉ AUX ÉTATS-UNIS', CX, 1492, { size: 38, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ua });
  }
}
function facts(g, t) { cross(g, t, CUT_D, alias, y1953, 'y53'); }

// ---------- 6 · category: short drink ----------
function category(g, t) {
  stage(g);
  const cy = 1010, r = 370, inA = ss(seg(t, SC[0] + .1, SC[0] + .7));
  g.save(); g.globalAlpha *= inA; g.translate(0, (1 - inA) * 40);
  const v = .35 * back(seg(t, SEVENTY - .5, SEVENTY + .35), 1.6), lim = t > LIMIT ? 1 : 0, lf = flash(t, LIMIT, .7);
  T.dial(g, CX, cy, r, v, { labels: ['0', '5', '10', '15', '20'], lit: flash(t, SEVENTY, .4) });
  if (lim) D.glow(g, CX, cy - r * 1.3, 120, '#ff6a6a', .25 + .4 * lf);
  D.gline(g, [[CX, cy - r * 1.18], [CX, cy - r * 1.42]], { w: 5, color: lim ? mix('#E8566B', '#ffffff', lf * .5) : rgba(C.gold1, .5) });
  T.goldText(g, '10 cl', CX + 118, cy - r * 1.27, { size: 40, font: 'Josefin', weight: 600, alpha: ss(seg(t, 45.8, 46.1)), shadow: false });
  plainText(g, 'CENTILITRES', CX, cy + 92, { size: 26, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: .8, shadow: false });
  g.restore();
  const dp = back(seg(t, SEVENTY - .02, SEVENTY + .4));
  if (dp > 0) { g.save(); g.globalAlpha *= clamp(dp); g.translate(CX, 1330); g.scale(dp, dp); g.translate(-CX, -1330); T.decoDigits(g, '70', CX - 50, 1330, 110); T.goldText(g, 'ml', CX + 95, 1330, { size: 54, font: 'Josefin', weight: 600, shadow: false }); g.restore(); }
  chapter(g, t, 'Short drink', 'CATÉGORIE', SC[0] + .3);
}

// ---------- 7 · type: all day ----------
function type(g, t) {
  stage(g, { tint: C.emerald, a: .1 });
  const cy = 950, r = 285, inA = ss(seg(t, SC[1] + .1, SC[1] + .7));
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 48, r0: r * 1.25, r1: r * 1.25 + 260 * eo(seg(t, SC[1] + .1, SC[1] + 1.1)), mode: 'lines', w: 1.4, alpha: .5 });
  const k = eio(seg(t, SPIN[0], SPIN[1]));
  T.clockFace(g, CX, cy, r, { h: lerp(10, 22, k), m: lerp(10, 730, k) % 60, roman: true, lit: flash(t, SPIN[1], .8) });
  g.restore();
  goldWord(g, 'À toute heure', CX, 1440, 96, ss(seg(t, 49.45, 49.85)));
  chapter(g, t, 'All day', 'TYPE', SC[1] + .1);
}

// ---------- 8 · glassware: the coupe ----------
function glassware(g, t) {
  stage(g);
  const rimY = 820, R = 260, lift = ss(seg(t, SC[2] + .1, SC[2] + .7)), bottom = rimY + R * .62, footY = bottom + R * 1.22;
  D.gline(g, [[CX - 360, footY + 30], [CX + 360, footY + 30]], { w: 3, alpha: lift }); D.gline(g, [[CX - 330, footY + 42], [CX + 330, footY + 42]], { w: 1.2, alpha: lift });
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40); coupe(g, CX, rimY, R, { color: '#EFE6CF', level: 0, zest: false }); g.restore();
  const lab = (x, y, s, al, align = 'center') => plainText(g, s, x, y, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: al, align });
  bracket(g, [CX - 120, footY], [CX - 120, bottom], eo(seg(t, PIED - .1, PIED + .4))); lab(CX - 145, (footY + bottom) / 2 + 12, 'À PIED', ss(seg(t, PIED, PIED + .3)), 'right');
  bracket(g, [CX - R, rimY - 70], [CX + R, rimY - 70], eo(seg(t, EVASE - .1, EVASE + .4)), 16, false); lab(CX, rimY - 98, 'ÉVASÉ', ss(seg(t, EVASE, EVASE + .3)));
  goldWord(g, '15 – 20 cl', CX + 270, (footY + bottom) / 2 + 20, 64, ss(seg(t, 55.0, 55.4)));
  const ia = ss(seg(t, NOICE - .4, NOICE - .1));
  if (ia > 0) { iceCube(g, CX, 1440, 90, .15, '#CFE6F0', ia); strike(g, CX - 80, 1380, CX + 80, 1500, eo(seg(t, NOICE, NOICE + .25)), 6); lab(CX, 1556, 'SANS GLACE', ss(seg(t, NOICE, NOICE + .3))); }
  chapter(g, t, 'Coupe', 'VERRE', SC[2] + .3);
}

// ---------- 9 · technique: the salt rim, then the shaker; the app's six steps ----------
const CG = { x: 300, rimY: 880, R: 170 };
const BT = { x: 690, base: 1200, wt: 230, wb: 168, h: 380 };
const SM = { x: 905, base: 1200, wt: 176, wb: 134, h: 250 };
function saucer(g, x, y, a) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a;
  g.beginPath(); g.ellipse(x, y + 10, 215, 30, 0, 0, TAU); g.fillStyle = K.accentD; g.fill(); D.gline(g, D.arcPts(x, y + 10, 215, 0, TAU, 64, 30), { w: 2.2 });
  g.beginPath(); g.ellipse(x, y + 3, 190, 21, 0, 0, TAU); g.fillStyle = '#EFE8E2'; g.fill();
  for (let i = 0; i < 160; i++) { const an = D.hash(i * 2.7) * TAU, q = Math.sqrt(D.hash(i * 6.1)) * .98; g.fillStyle = D.hash(i) > .4 ? '#FFFFFF' : '#CFC4BC'; g.fillRect(x + Math.cos(an) * 188 * q, y + 1 + Math.sin(an) * 20 * q, 4, 4); }
  g.restore();
}
function technique(g, t) {
  stage(g);
  const lift = ss(seg(t, SC[3] + .1, SC[3] + .8));
  D.gline(g, [[80, BT.base + 26], [W - 80, BT.base + 26]], { w: 3, alpha: lift }); D.gline(g, [[110, BT.base + 38], [W - 110, BT.base + 38]], { w: 1.2, alpha: lift });
  const small = Math.min(1, POUR2.reduce((s, [a, b], i) => s + ss(seg(t, a, b)) * FRAC[i], 0));
  const join = eio(seg(t, JOIN, JOIN + .3)), shk = t >= SHAKE[0] && t < SHAKE[1] ? Math.sin(TAU * 7 * (t - SHAKE[0])) * (1 - .3 * seg(t, SHAKE[0], SHAKE[1])) : 0;
  const lift2 = eio(seg(t, SHAKE[1] - .02, SHAKE[1] + .14)), tip = eio(seg(t, PASS[0] - .14, PASS[0] + .14)) * (1 - eio(seg(t, PASS[1], PASS[1] + .4)));
  const back2 = ss(seg(t, PASS[1] + .1, PASS[1] + .5)), drain = Math.sin(Math.PI * seg(t, DRAIN - .1, DRAIN + .9));
  if (t >= ICE_T - .05 && t < JOIN) [[-.22, 0], [.18, .05], [0, .1], [-.05, -.06]].forEach(([dx, dd], i) => {
    const k = ei(seg(t, ICE_T - .05 + dd, ICE_T + .2 + dd)); if (k > 0) iceCube(g, BT.x + dx * BT.wt + drain * 28, lerp(500, BT.base - BT.h + 18, k) + drain * 18, 52, .3 * i + .3 * drain, '#CFE6F0', lift);
  });
  g.save(); g.globalAlpha *= lift;
  {
    const bx = lerp(BT.x - 90 * drain, CG.x + 344, tip), by = lerp(BT.base, CG.rimY - 337, tip), rot = -2.05 * tip + .32 * drain + .18 * shk, shx = 14 * shk;
    tin(g, bx + shx, by, BT.wt, BT.wb, BT.h, { rot, fill: t > JOIN && t < PASS[1] ? 1 : 0 });
    if (drain > 0) { const lipX = bx + Math.sin(.32 * drain) * BT.h + BT.wt / 2 * Math.cos(.32 * drain), lipY = by - Math.cos(.32 * drain) * BT.h + BT.wt / 2 * Math.sin(.32 * drain); D.gline(g, [[lipX, lipY], [lipX + 10, lipY + 180 * drain]], { w: 4, color: rgba('#CFE6F0', .8 * drain) }); }
    if (t < JOIN) tin(g, SM.x + 60 * drain, SM.base, SM.wt, SM.wb, SM.h, { fill: small });
    else if (t < SHAKE[1] + .2) { if (lift2 < .97) {
      const topY = BT.base - BT.h + 36, x = lerp(SM.x, BT.x, join), y = lerp(SM.base, topY - SM.h, join) - Math.sin(Math.PI * join) * 160 - lift2 * 320;
      g.save(); g.translate(BT.x + shx, BT.base); g.rotate(.18 * shk); g.translate(-BT.x, -BT.base); g.globalAlpha *= 1 - lift2;
      g.translate(x, y); g.rotate(Math.PI * join); g.translate(-x, -y); tin(g, x, y, SM.wt, SM.wb, SM.h, { fill: 0 }); g.restore();
    } } else tin(g, SM.x, SM.base, SM.wt, SM.wb, SM.h, { fill: 0, alpha: back2 });
  }
  g.restore();
  // --- the coupe: turned over into the salt, then ice in, stirred, ice out, and the drink ---
  const sIn = ss(seg(t, SC[3] + .3, SC[3] + .9)) * (1 - ss(seg(t, DIP[3] - .2, DIP[3] + .1)));
  const turn = eio(seg(t, DIP[0], DIP[1])) * (1 - eio(seg(t, DIP[2], DIP[3]))), dipping = t >= DIP[1] && t < DIP[2];
  const lvl = .82 * ss(seg(t, PASS[0] + .05, PASS[1])), salt = ss(seg(t, DIP[1], DIP[1] + .35));
  const move = turn * (1192 - CG.rimY) - Math.sin(Math.PI * turn) * 120 * (turn < 1 ? 1 : 0), rx = CG.x + (dipping ? 7 * Math.sin((t - DIP[1]) * 24) : 0) + 55 * Math.sin(Math.PI * turn);
  saucer(g, CG.x, 1196, sIn * ss(seg(t, STEP[0] + .3, STEP[0] + .6)));
  g.save(); g.globalAlpha *= lift; g.translate(rx, CG.rimY + move + (1 - lift) * 40); g.rotate(Math.PI * turn); g.translate(-CG.x, -CG.rimY);
  coupe(g, CG.x, CG.rimY, CG.R, { color: lvl > 0 ? MG : '#CFE6F0', level: lvl, zest: false, bubbles: 0, t }); saltRim(g, CG.x, CG.rimY, CG.R, salt); g.restore();
  if (dipping) for (let i = 0; i < 18; i++) { const q = (t * 3 + D.hash(i * 4.3)) % 1, s = D.hash(i) > .5 ? 1 : -1; g.fillStyle = rgba('#FFFFFF', .9 * (1 - q)); g.fillRect(CG.x + s * (150 + 60 * q), 1190 - 50 * Math.sin(q * Math.PI) * D.hash(i * 3), 5, 5); }
  if (t > DIP[3] - .1 && t < DIP[3] + .4) D.sparkle(g, CG.x + 110, CG.rimY - 16, 28 * Math.sin(seg(t, DIP[3] - .1, DIP[3] + .4) * Math.PI));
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
    g.save(); g.fillStyle = rgba(MG, .95); g.fillRect(CG.x + 60 - sw / 2, CG.rimY - 62, sw, bot - CG.rimY + 62); g.restore(); D.glow(g, CG.x + 60, bot, 70, MG, .3);
  }
  const m = seg(t, STEP[0] - .05, STEP[0] + .65);
  if (m > 0 && m < 1) { D.glow(g, lerp(CG.x - 180, CG.x + 180, ss(m)), CG.rimY + 40, 120, '#fff6e0', .3 * Math.sin(m * Math.PI)); D.sparkle(g, lerp(CG.x - 150, CG.x + 150, ss(m)), CG.rimY - 10, 24 * Math.sin(m * Math.PI)); }
  if (t > SHAKE[0] && t < SHAKE[1]) D.speedLines(g, BT.x + 170, BT.base - BT.h * .6, 0, { n: 4, len: 90, spread: 40, alpha: .6 });
  let cur = -1;
  STEP.forEach((s, i) => { const on = t >= s; if (on) cur = i; T.floorMedallion(g, String(i + 1), CX + (i - 2.5) * 162, 1400, 46, { alpha: lift * (on ? 1 : .32), lit: flash(t, s, .6) + (on ? .25 : 0) }); });
  if (cur >= 0) plainText(g, STEP_LBL[cur], CX, 1500, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, STEP[cur], STEP[cur] + .25)) });
  chapter(g, t, 'Le shaker', 'TECHNIQUE', SC[3] + .35);
}

// ---------- 10 · balance: 40 / 20 / 10, and the salt all around ----------
function balance(g, t) {
  stage(g, { tint: AGA_L, a: .06 });
  const cy = 930, R = 255, b = ss(seg(t, BLEND[0], BLEND[1])), rot = .9 * ss(seg(t, BLEND[0], 88.8)), inA = ss(seg(t, SC[4] + .1, SC[4] + .7));
  const COL = ['#E9D9A8', '#EBA83E', '#8DBB3A'], DARK = [1, 1, 0];
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 60, r0: R * 1.12, r1: R * 1.12 + 200 * eo(seg(t, SC[4] + .2, SC[4] + 1.2)), mode: 'lines', w: 1.3, alpha: .45 });
  D.gline(g, D.arcPts(CX, cy, R + 14, 0, TAU, 96), { w: 2.2 });
  let acc = 0; const labels = [];
  FRAC.forEach((f, i) => {
    const span = f * TAU, a0 = -Math.PI / 2 + acc + rot; acc += span;
    const p = eio(seg(t, WEDGE[i] - .05, WEDGE[i] + .35)); if (p <= 0) return;
    const am = a0 + span / 2, rt = ROLE[i], pop = 22 * Math.sin(Math.PI * seg(t, rt, rt + .7)) * (1 - b), ox = Math.cos(am) * pop, oy = Math.sin(am) * pop;
    const pts = [[CX + ox, cy + oy], ...D.arcPts(CX + ox, cy + oy, R, a0, a0 + span * p, 40), [CX + ox, cy + oy]], c = mix(COL[i], MG, b);
    g.save(); g.globalAlpha *= .93; const gr = g.createRadialGradient(CX - R * .2, cy - R * .3, 0, CX, cy, R * 1.1); gr.addColorStop(0, mix(c, '#FFFFF0', .35)); gr.addColorStop(1, mix(c, '#000000', .4)); g.fillStyle = gr; g.fill(D.toPath(pts, true)); g.restore();
    D.gline(g, pts, { w: 2.2, alpha: 1 - b * .75, closed: true });
    if (t >= rt && b < 1) D.glow(g, CX + Math.cos(am) * R * .6, cy + Math.sin(am) * R * .6, 160, C.glowCol, .25 * flash(t, rt, .8) * (1 - b));
    labels.push(() => {
      plainText(g, ING[i], CX + ox + Math.cos(am) * R * .6, cy + oy + Math.sin(am) * R * .6 + 11, { size: i === 2 ? 25 : 30, font: 'Josefin', weight: 600, color: DARK[i] ? '#3A1426' : C.ivory, track: i ? 1 : 3, alpha: ss(seg(t, WEDGE[i] + .2, WEDGE[i] + .5)) * (1 - b), shadow: !DARK[i] });
      const ra = ss(seg(t, rt - .05, rt + .3)) * (1 - ss(seg(t, BLEND[0], BLEND[0] + .4))), dx = Math.cos(am), rr = R + (i === 2 ? 78 : 50);
      goldWord(g, ROLE_LBL[i], CX + dx * rr, cy + Math.sin(am) * rr + (i === 2 ? -4 : 14), 42, ra, 'Italiana', dx > 0 ? 'left' : 'right');
    });
  });
  // the salt runs round the whole
  const sp = eio(seg(t, SEL - .3, SEL + .7));
  if (sp > 0) {
    if (sp < 1) D.glow(g, CX + Math.cos(-Math.PI / 2 + sp * TAU) * (R + 14), cy + Math.sin(-Math.PI / 2 + sp * TAU) * (R + 14), 110, '#ffffff', .4);
    for (let i = 0; i < 620; i++) { const f = D.hash(i * 1.7); if (f > sp) continue; const an = -Math.PI / 2 + f * TAU, q = R + 14 + (D.hash(i * 5.3) - .5) * 26, s = 2 + 3 * D.hash(i * 9.1); g.fillStyle = D.hash(i * 2.2) > .3 ? '#FFFFFF' : '#D9CFC4'; g.fillRect(CX + Math.cos(an) * q - s, cy + Math.sin(an) * q - s, 2 * s, 2 * s); }
  }
  labels.forEach(f => f());
  goldWord(g, 'Le sel', CX, cy + R + 122, 78, ss(seg(t, SEL - .35, SEL)) * (1 - ss(seg(t, BLEND[1], BLEND[1] + .3))));
  g.restore();
  const tp = back(seg(t, TAV - .3, TAV + .15));
  if (tp > 0) T.floorMedallion(g, '34%', CX, cy, 130 * clamp(tp, 0, 1.2), { sub: 'ALCOOL', lit: flash(t, TAV, .9) + .3 });
  ['Puissant', 'Acidulé', 'Frais'].forEach((w, i) => goldWord(g, w, CX + (i - 1) * 290, 1440, 60, ss(seg(t, TASTE[i] - .05, TASTE[i] + .3))));
  [-140, 150].forEach((dx, i) => { const a = ss(seg(t, TASTE[i + 1] - .05, TASTE[i + 1] + .3)); if (a > 0) D.sparkle(g, CX + dx, 1420, 8, { glow: .3, alpha: a }); });
  chapter(g, t, 'Équilibre', '40 · 20 · 10', SC[4] + .3);
}

// ---------- the film ----------
const ACT2 = [category, type, glassware, technique, balance];
const legend = (g, t) => cross(g, t, CUT_B, mexico, herrera, 'herrera');
export function renderFilm(g, t) {
  if (t < 3.05) ident(g, t, seg(t, .1, 2.9));
  else if (t < 3.75) { opening(g, t); const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, seg(t, 3.05, 3.75)); }
  else if (t < DOORS_A[1]) { opening(g, t); doorLeaves(g, seg(t, DOORS_A[0], DOORS_A[1] - .02)); }
  else if (t < DOORS_B[1]) { legend(g, t); doorLeaves(g, Math.max(1 - seg(t, DOORS_A[1], DOORS_A[1] + .45), seg(t, DOORS_B[0], DOORS_B[1] - .02))); }
  else if (t < CUT_C + .35) { cross(g, t, CUT_C, nom, facts, 'facts'); doorLeaves(g, 1 - seg(t, DOORS_B[1], DOORS_B[1] + .45)); }
  else if (t < SC[0]) { facts(g, t); doorLeaves(g, seg(t, SC[0] - .35, SC[0] - .05)); }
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
  on('ml', '40 60 70 ml', 4.5, 9.4, [780, 880, 960, 1260]);
  on('title1', 'Margarita', TITLE + .9, DOORS_A[0], [140, 210, 940, 390]);
  on('mex', 'MEXIQUE', 15.8, CUT_B - .2, [90, 200, 990, 460]);
  on('tij', 'Tijuana LA LÉGENDE', TIJ + .35, CUT_B - .1, [300, 1280, 780, 1450], true);   // the subtitle's own word
  on('y1938', '1938', Y1938 + .1, CUT_B - .1, [440, 540, 640, 740], true);
  on('carlos', 'Carlos Herrera LE BARMAN', CUT_B + .9, DOORS_B[0], [160, 220, 920, 410]);
  on('marj', 'Marjorie King', MARJ + .25, DOORS_B[0], [90, 1380, 510, 1460]);
  on('bot', 'GIN RHUM TEQUILA', BOT[2] + .2, DOORS_B[0], [580, 1160, 1010, 1260]);
  on('nom', 'Son nom L’AUTRE PISTE', 27.3, CUT_C - .1, [280, 220, 800, 380]);
  ['Margarita ESPAGNOL', 'Marguerite FRANÇAIS', 'Daisy ANGLAIS'].forEach((s, i) => on('nm' + i, s, NAME_T[i] + .15, CUT_C - .1, [40 + i * 335, 1105, 370 + i * 335, 1220]));
  on('fin30', 'Fin des années 30 ', 34.9, CUT_D - .05, [150, 220, 930, 380]);
  on('y53', '1953', 38.8, SC[0] - .35, [220, 170, 860, 420]);
  on('mg', 'Margarita', PUBLI + .1, SC[0] - .35, [300, 1000, 780, 1110]);
  on('usa', 'ADOPTÉ AUX ÉTATS-UNIS', USA + .2, SC[0] - .35, [200, 1455, 880, 1505], true);   // the subtitle's own words
  on('cat', 'Short drink CATÉGORIE', SC[0] + 1.5, SC[1] - .35, [250, 220, 830, 380]);
  on('ml70', '70 ml', SEVENTY + .3, SC[1] - .35, [380, 1150, 700, 1350]);
  on('cl10', '10 cl', 46.1, SC[1] - .35, [600, 500, 760, 560]);
  on('type', 'All day TYPE', SC[1] + 1.3, SC[2] - .35, [300, 220, 780, 380]);
  on('heure', 'À toute heure', 49.85, SC[2] - .35, [240, 1350, 840, 1460]);
  on('coupe', 'Coupe VERRE', SC[2] + 1.6, SC[3] - .35, [330, 220, 750, 380]);
  on('pied', 'À PIED ÉVASÉ', EVASE + .3, SC[3] - .35, [150, 680, 940, 1200], true);
  on('cap2', '15 – 20 cl', 55.4, SC[3] - .35, [660, 1080, 970, 1170]);
  on('noice', 'SANS GLACE', NOICE + .3, SC[3] - .35, [380, 1520, 700, 1565], true);
  on('shaker', 'Le shaker TECHNIQUE', SC[3] + 1.65, SC[4] - .35, [280, 220, 800, 380]);
  STEP.forEach((s, i) => on('step' + i, STEP_LBL[i], s + .25, i < 5 ? STEP[i + 1] : SC[4] - .35, [200, 1470, 880, 1510], true));
  on('equil', 'Équilibre 40 · 20 · 10', SC[4] + 1.6, CLOSE[0], [250, 220, 830, 380]);
  ROLE.forEach((s, i) => on('role' + i, ING[i] + ' ' + ROLE_LBL[i], s + .3, BLEND[0] + .2, [40, 560, 1040, 1380]));
  on('sel', 'Le sel', SEL, BLEND[1] + .1, [420, 1240, 660, 1320]);
  on('taste', 'Puissant Acidulé Frais', TASTE[2] + .3, CLOSE[0], [100, 1380, 980, 1460], true);   // the subtitle's own words
  on('tav', '34% ALCOOL', TAV, CLOSE[0], [410, 800, 670, 1060]);
  on('word', 'Knowtail L’ATELIER DU BARMAN', CLOSE[1], DUR, [200, 1210, 880, 1520]);
  on('health', 'L’abus d’alcool est dangereux pour la santé, à consommer avec modération.', OUTRO[1], DUR, [200, 1615, 880, 1685], true);
  return o;
}

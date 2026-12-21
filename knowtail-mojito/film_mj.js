// Knowtail Deco · « Mojito » (1080×1920, 24 fps, 98 s).
// The voice-over is the full ElevenLabs take (voix/vo-elevenlabs.mp3), cut into 15 lines (voix/L*.wav) placed at
// voix/starts.json. Every beat below sits on a word of those lines (voix/film_words.json, film time).
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import * as B from './engine/bulbs.js';
import { K, ground } from './knowtail.js';
import { rocks, coupe } from './glass.js';
const { C, seg, ss, eo, eio, ei, back, lerp, clamp, mix, rgba, TAU } = D;

export const W = 1080, H = 1920, DUR = 97.9;
const CX = W / 2;
const MJ = '#CFE3A8';                       // the app's colour for the drink
const MINT = '#3E8E3A', MINT_L = '#7CC05A', LIME = '#7DB52E', RUM = '#F3EBD3', LIMEJ = '#D8E89A';

// ---------- subtitles: [first word time, text]; each card ends just before the next, the last of a line just after its speech ----------
const LINES = [
  [12.48, [[3.63, 'Dix feuilles de menthe.'], [4.90, 'Une cuillère de bar de sucre en poudre.'], [7.32, 'Vingt millilitres de citron vert.'], [9.22, 'Cinquante de rhum cubain.'], [10.94, 'Cinquante d’eau gazeuse.']]],
  [17.83, [[13.28, 'Le Mojito…'], [14.42, 'le petit jus, en espagnol.'], [16.32, 'Le grand classique de Cuba.']]],
  [27.76, [[18.52, 'La légende remonte au XVIe siècle :'], [20.58, 'les marins du corsaire Francis Drake'], [22.26, 'auraient bu un mélange d’eau-de-vie,'], [24.06, 'de menthe, de citron vert et de sucre,'], [26.06, 'baptisé « El Draque ».']]],
  [34.67, [[28.45, 'La recette, elle, est publiée'], [30.04, 'pour la première fois à Cuba, en 1929,'], [32.22, 'dans le « Libro de Cocktail »'], [33.60, 'de Juan Lasa.']]],
  [41.46, [[35.03, 'Plus tard, La Bodeguita del Medio,'], [37.08, 'à La Havane, en fait sa signature,'], [39.10, 'et Hemingway, dit-on,'], [40.44, 'en devient un habitué.']]],
  [47.21, [[42.35, 'Sa catégorie : long drink.'], [44.18, 'Cent vingt millilitres de liquide,'], [45.72, 'au-delà des dix centilitres.']]],
  [51.91, [[47.92, 'Son type : all day.'], [49.46, 'Frais, à boire'], [50.34, 'à n’importe quel moment de la journée.']]],
  [57.11, [[52.58, 'Sa verrerie : le highball.'], [54.38, 'Un verre haut et droit,'], [55.62, 'pour les long drinks allongés.']]],
  [64.54, [[57.84, 'Sa technique : le direct.'], [59.54, 'On mire le verre,'], [60.58, 'on le remplit de glace,'], [61.64, 'on le rafraîchit à la cuillère de bar,'], [63.24, 'puis on retire la glace.']]],
  [70.27, [[64.76, 'On pile légèrement la menthe'], [66.24, 'avec le sucre,'], [67.22, 'on verse le citron vert,'], [68.24, 'et on mélange pour dissoudre le sucre.']]],
  [74.88, [[70.53, 'On remplit de glace,'], [71.62, 'on verse le rhum et l’eau gazeuse'], [73.08, 'bien fraîche…'], [73.86, 'et on mélange.']]],
  [78.23, [[75.11, 'Une tranche de citron vert,'], [76.50, 'une tête de menthe,'], [77.42, 'et une paille.']]],
  [85.30, [[79.07, 'Son équilibre :'], [80.08, 'la fraîcheur de la menthe,'], [81.48, 'l’acidité du citron vert,'], [83.04, 'la douceur du sucre,'], [84.30, 'la force du rhum.']]],
  [90.59, [[85.55, 'Le résultat : un cocktail'], [86.78, 'frais, acidulé et désaltérant,'], [89.16, 'à treize pour cent d’alcool.']]],
];
export const SUBS = LINES.flatMap(([end, cards]) => cards.map(([a, x], i) => [a, +(i < cards.length - 1 ? cards[i + 1][0] - .06 : end + .05).toFixed(2), x]));

// ---------- beats (film time, on the words) ----------
const LEAVES = 4.22, SUGAR = 6.14;
const POUR = [[8.12, 8.70], [9.98, 10.70], [11.86, 12.50]];        // citron vert, rhum, eau gazeuse
const VOL = [20, 50, 50], ML = ['20', '70', '120'], POUR_COL = [LIMEJ, RUM, '#EAF4F0'];
const TITLE = 13.25, JUS = 14.58, GARN = 16.76;
const DOORS_A = [17.90, 18.20];
const XVI_T = [19.42, 19.50, 19.58, 19.66], DRAKE = 19.95, CUT_B = 23.45;
const ROWS = [23.58, 24.10, 24.74, 25.68], ROW_LBL = ['EAU-DE-VIE', 'MENTHE', 'CITRON VERT', 'SUCRE'], BAPT = 26.06;
const CUT_C = 28.20, CUBA_T = [30.82, 30.90, 30.98, 31.06], Y1929 = 31.42, LIBRO = 32.66, LASA = 33.94;
const CUT_D = 35.50, BODE = 35.78, HAVANE = 37.20, HEM = 39.20;
const SC = [41.90, 47.60, 52.40, 57.60, 78.60];                 // category | type | glassware | technique | balance
const CLOSE = [91.60, 92.10];
// category
const LONGD = 43.36, ONETWENTY = 44.18, LIMIT = 46.42;
// type
const SPIN = [48.68, 50.10], FRAIS = 49.46;
// glassware
const HAUT = 54.88, DROIT = 55.32, CAPA = 56.02;
// technique: one medallion per group of steps of the app's method
const STEP = [59.68, 61.82, 65.08, 67.28, 70.62, 75.24];
const STEP_LBL = ['MIRER · GLACER', 'RAFRAÎCHIR · RETIRER', 'PILER', 'CITRON · MÉLANGER', 'GLACE · RHUM · SODA', 'GARNIR'];
const ICE1 = 60.76, STIR1 = [61.82, 63.10], ICE_OUT = 63.68, LEAF2 = 64.80, PRESS = [65.08, 66.60];
const POUR2 = [[67.28, 67.90], [71.68, 72.30], [72.62, 73.40]], STIR2 = [68.74, 69.80], ICE2 = 70.62, STIR3 = [74.30, 75.00];
const SLICE = 75.24, SPRIG = 76.62, STRAW = 77.68;
// balance
const ROLE = [80.20, 81.54, 83.14, 84.40], ING = ['MENTHE', 'CITRON', 'SUCRE', 'RHUM'], ROLE_LBL = ['FRAÎCHEUR', 'ACIDITÉ', 'DOUCEUR', 'FORCE'];
const WEDGE = [79.40, 79.56, 79.72, 79.88];
const BLEND = [85.70, 86.70], TASTE = [86.78, 87.56, 88.36], TAV = 89.40;
const WORD = 92.60, TAG = 93.74, OUTRO = [93.9, 94.5], OUT = [96.3, 97.4];

export function events() {
  const ev = [];
  ev.push({ t: 0.0, type: 'jingle' }, { t: 1.15, type: 'ting' }, { t: 3.05, type: 'doors_open' }, { t: 3.9, type: 'ice' });
  ev.push({ t: LEAVES, type: 'leaves' }, { t: SUGAR, type: 'sugar' });
  POUR.forEach(([a, b], i) => ev.push({ t: a, type: 'pour', dur: b - a, i }, { t: a + .02, type: 'bulb', i, note: ['F5', 'A5', 'C6'][i], v: .32 }));
  ev.push({ t: POUR[2][0] + .1, type: 'fizz', dur: 2.0 });
  ev.push({ t: TITLE, type: 'title' }, { t: JUS, type: 'sheen' }, { t: GARN, type: 'garnish' });
  ev.push({ t: DOORS_A[0], type: 'doors_close' }, { t: DOORS_A[1], type: 'doors_open' });
  XVI_T.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['D5', 'F5', 'A5', 'D6'][i], v: .42 }));
  ev.push({ t: 18.3, type: 'sea', dur: CUT_B - 18.3 }, { t: DRAKE, type: 'card' });
  ev.push({ t: CUT_B - .1, type: 'whoosh2' });
  ROWS.forEach((t, i) => ev.push({ t, type: 'row', i }));
  ev.push({ t: BAPT + .7, type: 'swap' });
  ev.push({ t: CUT_C - .1, type: 'whoosh2' });
  CUBA_T.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['C5', 'E5', 'G5', 'C6'][i], v: .42 }));
  ev.push({ t: Y1929 - .3, type: 'badge' }, { t: LIBRO, type: 'book' }, { t: LASA, type: 'sheen' });
  ev.push({ t: CUT_D - .1, type: 'whoosh2' }, { t: BODE - .6, type: 'card' }, { t: HEM - .9, type: 'sheen' });
  SC.forEach((b, i) => ev.push({ t: b - .35, type: 'doors_close' }, { t: b + .05, type: 'doors_open' }, { t: b - .4, type: 'fill', i }));
  ev.push({ t: ONETWENTY, type: 'bulb', i: 0, note: 'A5', v: .4 }, { t: LIMIT, type: 'limit' });
  ev.push({ t: SPIN[0], type: 'clock', dur: SPIN[1] - SPIN[0] }, { t: SPIN[1], type: 'chime' });
  ev.push({ t: SC[2] + .1, type: 'glass_set' }, { t: HAUT, type: 'draw' }, { t: DROIT, type: 'draw' }, { t: CAPA - .3, type: 'sheen' });
  STEP.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['C5', 'D5', 'F5', 'G5', 'A5', 'C6'][i], v: .42, step: true }));
  ev.push({ t: ICE1, type: 'ice_drop' }, { t: ICE_OUT, type: 'ice_out' }, { t: LEAF2, type: 'leaves' }, { t: ICE2, type: 'ice_drop' });
  [STIR1, STIR2, STIR3].forEach(([a, b]) => ev.push({ t: a, type: 'stir', dur: b - a }));
  ev.push({ t: PRESS[0], type: 'muddle', dur: PRESS[1] - PRESS[0] });
  POUR2.forEach(([a, b], i) => ev.push({ t: a, type: 'pour', dur: b - a, i }));
  ev.push({ t: POUR2[2][0] + .1, type: 'fizz', dur: 1.8 });
  ev.push({ t: SLICE, type: 'garnish' }, { t: SPRIG, type: 'pop' }, { t: STRAW, type: 'slide' });
  WEDGE.forEach((t, i) => ev.push({ t, type: 'wedge', i }));
  ROLE.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['G5', 'A5', 'C6', 'E6'][i], v: .38 }));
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


function iceCube(g, x, y, s, rot, tint = '#CFE6F0', a = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  const h = s / 2, d = s * .28;
  const front = [[-h, -h + d], [h - d, -h + d], [h - d, h], [-h, h]], topF = [[-h, -h + d], [-h + d, -h], [h, -h], [h - d, -h + d]], side = [[h - d, -h + d], [h, -h], [h, h - d], [h - d, h]];
  const tone = mix(tint, '#ffffff', .55), fill = (p, al) => { g.fillStyle = rgba(tone, al); g.fill(D.toPath(p, true)); };
  fill(front, .3); fill(topF, .5); fill(side, .2);
  for (const p of [front, topF, side]) { g.strokeStyle = rgba(C.goldHi, .6); g.lineWidth = 1.2; g.stroke(D.toPath(p, true)); }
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


// ---------- props ----------
const hbLevelY = (baseY, Hh, level) => baseY - .16 * Hh - .84 * Hh * level;
function leaf(g, x, y, s, rot = 0, col = MINT, a = 1) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .62, s, 0); g.quadraticCurveTo(0, s * .62, -s, 0); g.closePath();
  const gr = g.createLinearGradient(0, -s * .5, 0, s * .5); gr.addColorStop(0, mix(col, '#ffffff', .25)); gr.addColorStop(1, mix(col, '#000000', .3));
  g.fillStyle = gr; g.fill();
  g.strokeStyle = rgba('#E8F5C8', .55); g.lineWidth = Math.max(1, s * .06); g.beginPath(); g.moveTo(-s * .9, 0); g.lineTo(s * .85, 0); g.stroke();
  for (let i = 1; i < 4; i++) { const xx = -s + i * s * .45; g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx + s * .25, -s * .25); g.moveTo(xx, 0); g.lineTo(xx + s * .25, s * .25); g.stroke(); }
  g.restore();
}
function sprig(g, x, y, s, a = 1) {   // a head of mint: stem and five leaves, top pointing up
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a;
  D.gline(g, [[x, y + s * 1.6], [x, y - s * .2]], { w: Math.max(2, s * .12), color: '#4E7A2A' });
  leaf(g, x - s * .55, y + s * .55, s * .7, -2.6, MINT); leaf(g, x + s * .55, y + s * .55, s * .7, -.5, MINT);
  leaf(g, x - s * .45, y - s * .05, s * .62, -2.2, MINT_L); leaf(g, x + s * .45, y - s * .05, s * .62, -.9, MINT_L);
  leaf(g, x, y - s * .45, s * .55, -Math.PI / 2, MINT_L);
  g.restore();
}
function limeWheel(g, x, y, r, { rot = 0, a = 1 } = {}) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = '#4C8A1E'; g.fill();
  g.beginPath(); g.arc(0, 0, r * .9, 0, TAU); g.fillStyle = '#EEF3C8'; g.fill();
  for (let i = 0; i < 8; i++) {
    const a0 = (i + .07) * TAU / 8, a1 = (i + .93) * TAU / 8;
    g.beginPath(); g.moveTo(Math.cos((a0 + a1) / 2) * r * .1, Math.sin((a0 + a1) / 2) * r * .1); g.arc(0, 0, r * .82, a0, a1); g.closePath();
    const gr = g.createRadialGradient(0, 0, r * .1, 0, 0, r * .82); gr.addColorStop(0, '#E6F29A'); gr.addColorStop(1, '#A8CF3C'); g.fillStyle = gr; g.fill();
  }
  D.gline(g, D.arcPts(0, 0, r, 0, TAU, 48), { w: 1.6, color: '#2E5A10' });
  g.restore();
}
function straw(g, x0, y0, x1, y1, a = 1) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.lineCap = 'round';
  g.strokeStyle = mix(K.coupe, '#000', .25); g.lineWidth = 18; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = K.coupe; g.lineWidth = 12; g.stroke();
  g.setLineDash([16, 16]); g.strokeStyle = rgba(C.ivory, .85); g.lineWidth = 12; g.lineCap = 'butt'; g.stroke(); g.setLineDash([]);
  g.restore();
}
function muddler(g, x, yb, len, a = 1) {   // a gold-banded wooden muddler, its flat end at yb
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a;
  const p = D.toPath([[x - 14, yb - len], [x + 14, yb - len], [x + 22, yb - 40], [x + 22, yb], [x - 22, yb], [x - 22, yb - 40]], true);
  const gr = g.createLinearGradient(x - 22, 0, x + 22, 0); gr.addColorStop(0, '#5A3418'); gr.addColorStop(.4, '#B27A44'); gr.addColorStop(1, '#4A2A12');
  g.fillStyle = gr; g.fill(p); D.gline(g, [[x - 14, yb - len], [x + 14, yb - len], [x + 22, yb - 40], [x + 22, yb], [x - 22, yb], [x - 22, yb - 40], [x - 14, yb - len]], { w: 1.6 });
  for (const k of [.2, .23]) D.gline(g, [[x - 15, yb - len * (1 - k)], [x + 15, yb - len * (1 - k)]], { w: 2.4 });
  g.restore();
}
function barSpoon(g, x0, y0, x1, y1, a = 1) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a;
  const n = 40, pts = [];
  for (let i = 0; i <= n; i++) { const f = i / n; pts.push([lerp(x0, x1, f), lerp(y0, y1, f)]); }
  D.gline(g, pts, { w: 7, sheen: .5 });
  for (let i = 1; i < n; i += 2) { const [x, y] = pts[i]; D.gline(g, [[x - 5, y - 3], [x + 5, y + 3]], { w: 1.4, alpha: .8 }); }
  g.beginPath(); g.ellipse(x1, y1 + 8, 22, 9, Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, 0, TAU); g.fillStyle = D.goldFlat(g, x1, y1 + 8, 22); g.fill();
  D.fan(g, x0, y0, 20, { a0: Math.PI, a1: TAU, ribs: 5, fill: C.gold1, ring: .3 });
  g.restore();
}
function bubbles(g, cx, y0, y1, hw, t, n = 18, a = 1) {
  if (a <= 0 || y1 >= y0) return;
  for (let i = 0; i < n; i++) {
    const ph = (t * .6 + D.hash(i * 3.7)) % 1, bx = cx + (D.hash(i * 9.1) - .5) * hw * 1.6, by = lerp(y0, y1 + 8, ph);
    g.beginPath(); g.arc(bx + Math.sin(t * 4 + i) * 3, by, 2.5 + 3 * D.hash(i), 0, TAU); g.strokeStyle = rgba('#F4FFF0', .7 * a * Math.sin(ph * Math.PI)); g.lineWidth = 1.4; g.stroke();
  }
}
function stream(g, t, pours, cols, x, top, bot, w0 = 13) {
  pours.forEach(([a, b], i) => {
    if (t < a - .05 || t > b + .1) return;
    const w = w0 * ss(seg(t, a - .05, a + .06)) * (1 - ss(seg(t, b - .05, b + .08)));
    const y0 = top + (bot - top) * ss(seg(t, b - .04, b + .08)), c = cols[i];
    g.save(); const gr = g.createLinearGradient(0, y0, 0, bot);
    gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(.25, rgba(c, .95)); gr.addColorStop(1, rgba(c, .95));
    g.fillStyle = gr; g.fillRect(x - w / 2, y0, w, bot - y0); g.restore();
    D.glow(g, x, bot, 80, c, .22);
  });
}
// leaves fallen to the floor of the glass; `crush` 0..1 flattens and darkens them
function leafBed(g, cx, floorY, hw, n, { k = 1, crush = 0, t0 = 0, t = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const d = clamp(seg(t, t0 + i * .04, t0 + i * .04 + .45));
    if (d <= 0) continue;
    const fx = cx + (D.hash(i * 4.3) - .5) * hw * 1.5, fy = floorY - 14 - D.hash(i * 2.9) * 40 * (1 - crush * .7);
    const y = lerp(floorY - 620, fy, ei(d)), rot = D.hash(i * 7.7) * TAU + (1 - d) * 3;
    leaf(g, fx + Math.sin(d * 6 + i) * 20 * (1 - d), y, 26 * (1 - crush * .25), rot, mix(i % 3 ? MINT : MINT_L, '#1E4A1A', crush * .5), k);
  }
}
function sugarFall(g, cx, floorY, t, t0) {
  const d = seg(t, t0, t0 + .7);
  if (d <= 0 || d >= 1) return;
  for (let i = 0; i < 40; i++) {
    const x = cx + (D.hash(i * 3.1) - .5) * 60 * (1 + d), y = lerp(floorY - 640, floorY - 20, clamp(d * 1.3 - D.hash(i) * .3));
    g.fillStyle = rgba('#FFFFFF', .85 * (1 - d * .5)); g.fillRect(x, y, 4, 4);
  }
}

// ---------- 2 · the recipe, poured ----------
function pourMix(t) {
  let ml = 0;
  POUR.forEach(([s, e], i) => { ml += ss(seg(t, s, e)) * VOL[i]; });
  const p1 = ss(seg(t, POUR[1][0], POUR[1][1])), p2 = ss(seg(t, POUR[2][0], POUR[2][1]));
  return { lvl: ml / 120, col: mix(mix(LIMEJ, '#E2EBC0', p1), MJ, p2), a: lerp(lerp(.62, .55, p1), .45, p2) };
}
function opening(g, t) {
  bg(g);
  g.save();
  zoom(g, CX, 1150, lerp(1.0, 1.06, ss(seg(t, 3.3, 17.8))));
  D.sunburst(g, CX, 1180, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(MINT_L, .06) });
  D.chevrons(g, 0, W, 1520, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .35) });
  D.archFrame(g, CX, 1500, 820, 1160, { rings: 3, gap: 14, steps: 3, crown: 'round', fill: rgba(C.ink, .7) });
  D.gline(g, [[CX - 330, 1470], [CX + 330, 1470]], { w: 3 }); D.gline(g, [[CX - 300, 1482], [CX + 300, 1482]], { w: 1.2 });
  const baseY = 1450, GW = 320, GH = 640, top = baseY - GH, floorY = baseY - .16 * GH, full = .85;
  const pm = pourMix(t), lvl = pm.lvl * full, ly = hbLevelY(baseY, GH, lvl);
  const lift = ss(seg(t, 3.4, 4.0));
  stream(g, t, POUR, POUR_COL, CX - 30, 520, Math.min(ly, floorY) - 2);
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  const iceOn = t >= 3.85, iceDY = iceOn ? -700 * (1 - ei(seg(t, 3.85, 4.1))) : 0;
  rocks(g, CX, baseY, GW, GH, { color: pm.col, core: '#FFFFFF', level: lvl, ice: iceOn, iceDY, orange: false, liqA: pm.a });
  leafBed(g, CX, floorY, GW * .4, 10, { t, t0: LEAVES - .1 });
  sugarFall(g, CX, floorY, t, SUGAR - .1);
  bubbles(g, CX, floorY - 10, ly, GW * .4, t, 22, ss(seg(t, POUR[2][0], POUR[2][0] + .5)));
  // the garnish: a lime wheel on the rim, a head of mint, a straw
  const gl = back(seg(t, GARN - .05, GARN + .3), 1.4), gs = back(seg(t, GARN + .15, GARN + .5), 1.4), st = eo(seg(t, GARN + .35, GARN + .8));
  if (st > 0) straw(g, CX + 40 + (1 - st) * 300, top - 200 - (1 - st) * 300, CX - 20, floorY - 60, 1);
  if (gs > 0) sprig(g, CX - 70, top - 30 - (1 - clamp(gs)) * 200, 46, clamp(gs));
  if (gl > 0) limeWheel(g, CX + GW * .5 - 10, top + 10 - (1 - clamp(gl)) * 260, 70, { rot: .3, a: clamp(gl) });
  g.restore();
  if (t > GARN && t < GARN + .4) D.sparkle(g, CX + 190, top - 40, 30 * Math.sin(seg(t, GARN, GARN + .4) * Math.PI));
  // the graduation: three bulbs that light one per pour (counted light), gone before the garnish
  const ga = lift * (1 - ss(seg(t, GARN - .7, GARN - .3)));
  ML.forEach((ml, i) => {
    const y = 1200 - i * 110, s = POUR[i][0], on = t >= s ? (t < s + .18 ? 1.6 - (t - s) / .18 * .6 : 1) : 0, x = CX + 250;
    D.gline(g, [[x - 28, y], [x - 10, y]], { w: 1.6, alpha: ga });
    g.save(); g.globalAlpha *= ga;
    if (on > 0) D.glow(g, x + 10, y, 46, C.bulb, .45 * Math.min(1, on));
    g.beginPath(); g.arc(x + 10, y, 11, 0, TAU); g.fillStyle = on > 0 ? mix(C.bulb, '#ffffff', clamp(on - 1, 0, .6)) : '#2a1a12'; g.fill();
    g.strokeStyle = C.gold2; g.lineWidth = 2; g.stroke(); g.restore();
    T.goldText(g, ml, x + 40, y + 13, { size: 36, font: 'Italiana', alpha: ga * (on > 0 ? 1 : .45), shadow: false, align: 'left' });
  });
  T.goldText(g, 'ml', CX + 290, 1260, { size: 26, font: 'Josefin', weight: 600, alpha: ga * .7, shadow: false, align: 'left' });
  g.restore();
  T.titleBar(g, 'Mojito', CX, 300, { p: seg(t, TITLE, TITLE + 1.2), size: 112, track: 2, sheen: lerp(-.2, 1.2, seg(t, 16.4, 17.2)), wings: false, pad: 70 });
  plainText(g, '« PETIT JUS » EN ESPAGNOL', CX, 430, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, JUS - .2, JUS + .2)) });
}

// ---------- 3 · the legend: Drake's sailors, El Draque ----------
function galleon(g, x, wl, s, a, t) {
  const back2 = '#3A1426', rock = Math.sin(t * 1.3) * .03;
  g.save(); g.globalAlpha *= a; g.translate(x, wl); g.rotate(rock); g.scale(s, s);
  const draw = (pts, col, al = 1) => { D.airbrush(g, pts, { base: col, dir: -2.3, rim: 1.4, alpha: al }); D.gline(g, pts, { w: 1.4, alpha: .8 }); };
  // masts
  for (const [mx, mh] of [[-150, 430], [0, 520], [150, 380]]) D.gline(g, [[mx, -40], [mx, -40 - mh]], { w: 4 });
  D.gline(g, [[170, -60], [330, -200]], { w: 3 });          // bowsprit
  // square sails, two per mast
  for (const [mx, mh, sw] of [[-150, 430, 120], [0, 520, 150], [150, 380, 110]]) {
    for (const [y0, y1, k] of [[-40 - mh * .95, -40 - mh * .6, .8], [-40 - mh * .55, -40 - mh * .15, 1]]) {
      const w = sw * k;
      draw([[mx - w * .9, y0], [mx + w * .9, y0], [mx + w, y1], [mx - w, y1]], '#E8D9B8', .9);
    }
    g.beginPath(); g.moveTo(mx, -40 - mh); g.lineTo(mx + 46, -40 - mh + 12); g.lineTo(mx, -40 - mh + 24); g.closePath(); g.fillStyle = C.burgL; g.fill();
  }
  // hull: raised stern on the left
  draw([[-300, -150], [-200, -150], [-190, -90], [200, -90], [300, -120], [250, 0], [-230, 0], [-300, -150]], back2);
  D.gline(g, [[-250, -60], [260, -60]], { w: 2 });
  for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(-160 + i * 60, -40, 7, 0, TAU); g.fillStyle = C.bulb; g.fill(); }
  g.restore();
}
function sea(g, y0, t, a) {
  for (let r = 0; r < 7; r++) {
    const y = y0 + r * 52, amp = 10 + r * 2, ph = t * (1.2 + r * .15) + r;
    const pts = []; for (let x = -20; x <= W + 20; x += 20) pts.push([x, y + Math.sin(x / 70 + ph) * amp]);
    const poly = [...pts, [W + 20, y + 60], [-20, y + 60]];
    g.save(); g.globalAlpha *= a; g.fillStyle = mix('#123A3A', '#06161A', r / 7); g.fill(D.toPath(poly, true)); g.restore();
    D.gline(g, pts, { w: 1.4, alpha: .55 * a });
  }
}
let XSIGN = null;
function legendA(g, t) {
  bg(g);
  D.sunburst(g, CX, 1150, { rays: 60, r0: 0, r1: 1700, mode: 'wedges', colorA: rgba('#C2683A', .09) });
  const sky = g.createLinearGradient(0, 600, 0, 1160); sky.addColorStop(0, 'rgba(194,104,58,0)'); sky.addColorStop(1, 'rgba(194,104,58,.35)'); g.fillStyle = sky; g.fillRect(0, 600, W, 560);
  D.glow(g, CX + 230, 1120, 260, '#F0B060', .35);
  const a = ss(seg(t, DOORS_A[1], DOORS_A[1] + .8));
  galleon(g, CX - 40 + (t - 18.2) * 8, 1210, 1, a, t);
  sea(g, 1160, t, a);
  XSIGN = XSIGN || B.buildSign('XVIe', { size: 230, spacing: 19 });
  const s = 520 / XSIGN.w;
  B.drawSign(g, XSIGN, CX - XSIGN.w * s / 2, 190, s, { lit: B.litSequence(t, XVI_T, { chaseFrom: 20.4, chaseSpeed: 10 }) });
  plainText(g, 'SIÈCLE', CX, 520, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 12, alpha: ss(seg(t, 19.82, 20.1)) });
  T.titleBar(g, 'Francis Drake', CX, 1420, { p: seg(t, 19.5, 20.6), size: 80, track: 2, sub: 'LE CORSAIRE', subSize: 24, sheen: .45, wings: false, pad: 56 });
}
function legendB(g, t) {
  stage(g, { tint: '#C2683A', a: .07 });
  T.titleBar(g, 'El Draque', CX, 320, { p: seg(t, CUT_B, CUT_B + 1.1), size: 100, track: 2, sub: 'LA LÉGENDE · XVIe SIÈCLE', subSize: 26, sheen: lerp(-.2, 1.2, seg(t, BAPT + .6, BAPT + 1.3)), wings: false, pad: 64 });
  const ca = ss(seg(t, CUT_B, CUT_B + .5)), cx = CX, top = 640;
  g.save(); g.globalAlpha *= ca;
  const card = D.rectPts(cx - 300, top, 600, 640); g.fillStyle = rgba(C.panelB, .85); g.fill(D.toPath(card, true));
  D.gline(g, card, { w: 2.2 }); D.gline(g, D.rectPts(cx - 286, top + 14, 572, 612), { w: 1 });
  D.fan(g, cx, top, 30, { a0: Math.PI, a1: TAU, ribs: 7, fill: C.gold1, ring: .3 });
  g.restore();
  const all = flash(t, BAPT, 1.0);
  ROWS.forEach((r, i) => {
    const ra = ss(seg(t, r - .1, r + .25)), y = 790 + i * 120;
    if (t >= r) D.glow(g, cx, y - 12, 170, C.glowCol, .25 * Math.max(flash(t, r, .7), all * .6));
    if (i) D.gline(g, [[cx - 40, y - 72], [cx + 40, y - 72]], { w: 1.2, alpha: ca * ra * .7 });
    plainText(g, ROW_LBL[i], cx, y + 14, { size: 42, font: 'Josefin', weight: 600, color: C.ivory, track: 6, alpha: ca * (.25 + .75 * ra) });
  });
  if (t >= ROWS[0] + .1) D.sparkle(g, cx + 250, 690, 14, { alpha: ca });
}
function legend(g, t) {
  const x = ss(seg(t, CUT_B - .2, CUT_B + .4));
  if (x < 1) legendA(g, t);
  if (x > 0) { const [c, h] = layer('legB'); legendB(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); }
}

// ---------- 4 · Cuba 1929: Juan Lasa's book; then La Bodeguita del Medio ----------
let CSIGN = null;
function cuba(g, t) {
  stage(g, { tint: C.emerald, a: .1 });
  CSIGN = CSIGN || B.buildSign('CUBA', { size: 230, spacing: 19 });
  const s = 600 / CSIGN.w;
  B.drawSign(g, CSIGN, CX - CSIGN.w * s / 2, 170, s, { lit: B.litSequence(t, CUBA_T, { chaseFrom: 31.8, chaseSpeed: 10 }) });
  const bp = seg(t, Y1929 - .3, Y1929 + .45);
  if (bp > 0) T.yearBadge(g, '1929', CX, 560, 88, { p: bp });
  // the book: a lacquer cover, gold frame, its title
  const k = back(seg(t, 31.5, 32.0), 1.4);
  if (k > 0) {
    const bx = CX, by = 1080, bw = 470, bh = 600;
    g.save(); g.globalAlpha *= clamp(k); g.translate(bx, by); g.scale(k, k); g.translate(-bx, -by);
    D.glow(g, bx, by, 420, '#000000', .5);
    const pts = D.rectPts(bx - bw / 2, by - bh / 2, bw, bh);
    const gr = g.createLinearGradient(bx - bw / 2, 0, bx + bw / 2, 0); gr.addColorStop(0, '#3E0C1F'); gr.addColorStop(.5, '#6A1A36'); gr.addColorStop(1, '#2E0816');
    g.fillStyle = gr; g.fill(D.toPath(pts, true));
    g.fillStyle = '#1E0610'; g.fillRect(bx - bw / 2 - 18, by - bh / 2 + 6, 18, bh - 12);                       // the spine
    D.gline(g, pts, { w: 2.4 }); D.gline(g, D.rectPts(bx - bw / 2 + 22, by - bh / 2 + 22, bw - 44, bh - 44), { w: 1.2 });
    D.fan(g, bx, by - 150, 60, { a0: Math.PI, a1: TAU, ribs: 9, fill: C.gold1, ring: .3 });
    plainText(g, 'LIBRO DE', bx, by - 50, { size: 34, font: 'Josefin', weight: 600, color: C.gold2, track: 10, shadow: false });
    T.goldText(g, 'Cocktail', bx, by + 40, { size: 80, font: 'DMSerif', track: 1 });
    D.gline(g, [[bx - 120, by + 90], [bx + 120, by + 90]], { w: 1.6 });
    const la = ss(seg(t, LASA - .3, LASA + .1));
    if (t >= LASA) D.glow(g, bx, by + 160, 160, C.glowCol, .3 * flash(t, LASA, .8));
    plainText(g, 'JUAN LASA', bx, by + 170, { size: 38, font: 'Josefin', weight: 600, color: C.ivory, track: 8, alpha: .6 + .4 * la, shadow: false });
    g.restore();
  }
}
function havanaSkyline(g, base, a) {
  if (a <= 0) return;
  const back2 = '#3A1426', front = '#2A0E1C';
  const draw = (pts, col) => { D.airbrush(g, pts, { base: col, dir: -2.3, rim: 1.4, alpha: a }); D.gline(g, pts, { w: 1, alpha: .5 * a }); };
  // a domed capitol-like hall (generic)
  const dx = CX + 200, dr = 120, drumY = base - 300;
  const dome = [[dx - 260, base], [dx - 260, base - 200], [dx - dr - 20, base - 200], [dx - dr - 20, drumY], [dx - dr, drumY]];
  for (let i = 0; i <= 24; i++) { const k = i / 24, ang = Math.PI * k; dome.push([dx - Math.cos(ang) * dr, drumY - Math.sin(ang) * dr * 1.15]); }
  dome.push([dx + dr, drumY], [dx + dr + 20, drumY], [dx + dr + 20, base - 200], [dx + 260, base - 200], [dx + 260, base]);
  draw(dome, back2);
  draw([[dx - 10, drumY - dr * 1.15], [dx - 10, drumY - dr * 1.15 - 70], [dx, drumY - dr * 1.15 - 90], [dx + 10, drumY - dr * 1.15 - 70], [dx + 10, drumY - dr * 1.15]], back2);
  // palm trees
  for (const [px, ph] of [[90, 420], [400, 360], [1010, 400]]) {
    const top = [px + 30, base - ph];
    D.gline(g, [[px, base], [px + 10, base - ph * .5], top], { w: 9, color: rgba('#1E0A14', a) });
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI + i * Math.PI / 6 + .1, L = 120;
      const pts = [top, [top[0] + Math.cos(ang) * L * .5, top[1] + Math.sin(ang) * L * .3 - 20], [top[0] + Math.cos(ang) * L, top[1] + Math.sin(ang) * L * .4 + 30]];
      D.gline(g, pts, { w: 6, color: rgba('#1E0A14', a) });
    }
  }
  // colonial facades with arcades and balconies
  let x = -20, i = 0;
  while (x < W + 20) {
    const w = 150 + 70 * D.hash(i * 7.3 + 4), h = 190 + 80 * D.hash(i * 3.1 + 4);
    draw([[x, base + 40], [x, base + 40 - h], [x + w, base + 40 - h], [x + w, base + 40]], front);
    const n = Math.max(2, Math.floor(w / 55));
    for (let k = 0; k < n; k++) {
      const ax = x + (k + .5) * w / n;
      D.gline(g, [...D.arcPts(ax, base + 10, w / n * .32, Math.PI, TAU, 12), [ax + w / n * .32, base + 40]], { w: 1.2, alpha: .6 * a });
      if (D.hash(i * 11 + k) > .4) { g.save(); g.globalAlpha *= a * .85; g.fillStyle = C.bulb; g.fillRect(ax - 6, base + 40 - h * .7, 12, 20); g.restore(); }
    }
    D.gline(g, [[x + 10, base + 40 - h * .55], [x + w - 10, base + 40 - h * .55]], { w: 1.4, alpha: .6 * a });
    x += w + 4; i++;
  }
}
function havana(g, t) {
  bg(g);
  D.sunburst(g, CX, 1080, { rays: 60, r0: 0, r1: 1700, mode: 'wedges', colorA: rgba('#E59A12', .08) });
  const sky = g.createLinearGradient(0, 600, 0, 1180); sky.addColorStop(0, 'rgba(229,154,18,0)'); sky.addColorStop(1, 'rgba(229,154,18,.25)'); g.fillStyle = sky; g.fillRect(0, 600, W, 600);
  havanaSkyline(g, 1180, ss(seg(t, CUT_D, CUT_D + 1)));
  D.gline(g, [[60, 1490], [W - 60, 1490]], { w: 3 }); D.gline(g, [[90, 1504], [W - 90, 1504]], { w: 1.2 });
  D.fishScale(g, 60, 1510, W - 120, 220, 26, { stroke: rgba(C.gold1, .25), fillA: C.panelB, fillB: C.panelA });
  T.titleBar(g, 'La Bodeguita del Medio', CX, 1350, { p: seg(t, BODE - .5, BODE + .6), size: 66, track: 1, sub: 'LA HAVANE', subSize: 24, sheen: .45, wings: false, pad: 50 });
  const ha = ss(seg(t, HEM - .25, HEM + .15));
  if (t >= HEM) D.glow(g, CX, 300, 320, C.glowCol, .25 * flash(t, HEM, .9));
  goldWord(g, 'Hemingway', CX, 340, 104, ha, 'DMSerif');
  plainText(g, 'UN HABITUÉ, DIT-ON', CX, 430, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, 40.44, 40.8)) });
}
function cubaAct(g, t) {
  const x = ss(seg(t, CUT_D - .2, CUT_D + .4));
  if (x < 1) cuba(g, t);
  if (x > 0) { const [c, h] = layer('havana'); havana(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); }
}

// ---------- 5 · category: long drink, beyond the 10 cl bar ----------
function category(g, t) {
  stage(g);
  const cy = 1010, r = 370, inA = ss(seg(t, SC[0] + .1, SC[0] + .7));
  g.save(); g.globalAlpha *= inA; g.translate(0, (1 - inA) * 40);
  const v = .6 * back(seg(t, ONETWENTY - .5, ONETWENTY + .35), 1.6);
  const lim = t > LIMIT ? 1 : 0, lf = flash(t, LIMIT, .7);
  T.dial(g, CX, cy, r, v, { labels: ['0', '5', '10', '15', '20'], lit: flash(t, ONETWENTY, .4) });
  const up = [[CX, cy - r * 1.18], [CX, cy - r * 1.42]];
  if (lim) D.glow(g, CX, cy - r * 1.3, 120, C.glowCol, .25 + .4 * lf);
  D.gline(g, up, { w: 5, color: lim ? mix(C.gold2, '#ffffff', lf * .5) : rgba(C.gold1, .5) });
  const la = ss(seg(t, 44.7, 45.0));
  if (la > 0) T.goldText(g, '10 cl', CX + 118, cy - r * 1.27, { size: 40, font: 'Josefin', weight: 600, alpha: la, shadow: false });
  plainText(g, 'CENTILITRES', CX, cy + 92, { size: 26, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: .8, shadow: false });
  g.restore();
  const dp = back(seg(t, ONETWENTY - .02, ONETWENTY + .4));
  if (dp > 0) {
    g.save(); g.globalAlpha *= clamp(dp); g.translate(CX, 1330); g.scale(dp, dp); g.translate(-CX, -1330);
    T.decoDigits(g, '120', CX - 50, 1330, 110);
    T.goldText(g, 'ml', CX + 130, 1330, { size: 54, font: 'Josefin', weight: 600, shadow: false });
    g.restore();
  }
  chapter(g, t, 'Long drink', 'CATÉGORIE', SC[0] + .3);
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
  goldWord(g, 'Frais', CX, 1420, 96, ss(seg(t, FRAIS - .05, FRAIS + .35)));
  plainText(g, 'À TOUTE HEURE', CX, 1488, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 10, alpha: ss(seg(t, FRAIS - .05, FRAIS + .3)) });
  chapter(g, t, 'All day', 'TYPE', SC[1] + .3);
}

// ---------- 7 · glassware: the highball ----------
function glassware(g, t) {
  stage(g);
  const baseY = 1320, GW = 330, GH = 660, top = baseY - GH, lift = ss(seg(t, SC[2] + .1, SC[2] + .7));
  D.gline(g, [[CX - 360, baseY + 30], [CX + 360, baseY + 30]], { w: 3, alpha: lift }); D.gline(g, [[CX - 330, baseY + 42], [CX + 330, baseY + 42]], { w: 1.2, alpha: lift });
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  rocks(g, CX, baseY, GW, GH, { color: '#EAF4F0', level: 0, ice: false, orange: false });
  g.restore();
  const hb = eo(seg(t, HAUT - .1, HAUT + .4));
  bracket(g, [CX - 250, baseY], [CX - 250, top], hb);
  plainText(g, 'HAUT', CX - 280, (baseY + top) / 2 + 12, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: ss(seg(t, HAUT, HAUT + .3)), align: 'right' });
  const dr = eo(seg(t, DROIT - .1, DROIT + .45));
  if (dr > 0) for (const s of [-1, 1]) D.gline(g, [[CX + s * GW * .5, top], [CX + s * GW * .44 * 1.0, lerp(top, baseY, dr)]], { w: 3.4, glow: .8, color: C.gold2 });
  plainText(g, 'DROIT', CX + 230, (baseY + top) / 2 + 12, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: ss(seg(t, DROIT, DROIT + .3)), align: 'left' });
  goldWord(g, '30 – 35 cl', CX, 1470, 76, ss(seg(t, 54.9, 55.2)));
  chapter(g, t, 'Highball', 'VERRERIE', SC[2] + .3);
}

// ---------- 8 · technique: the direct ----------
function technique(g, t) {
  stage(g);
  const baseY = 1230, GW = 300, GH = 580, top = baseY - GH, floorY = baseY - .16 * GH, lift = ss(seg(t, SC[3] + .1, SC[3] + .8));
  D.gline(g, [[CX - 330, baseY + 26], [CX + 330, baseY + 26]], { w: 3, alpha: lift }); D.gline(g, [[CX - 300, baseY + 38], [CX + 300, baseY + 38]], { w: 1.2, alpha: lift });
  // the liquid: lime juice, then rum and soda
  let ml = 0; POUR2.forEach(([a, b], i) => { ml += ss(seg(t, a, b)) * VOL[i]; });
  const lvl = ml / 120 * .85, ly = hbLevelY(baseY, GH, lvl);
  const p2 = ss(seg(t, POUR2[2][0], POUR2[2][1])), col = mix(mix(LIMEJ, '#E2EBC0', ss(seg(t, POUR2[1][0], POUR2[1][1]))), MJ, p2);
  const tilt = 0;
  // the stirs and the muddle go in before the glass so the crystal sits over them
  [STIR1, STIR2, STIR3].forEach(([a, b]) => {
    const sa = ss(seg(t, a - .1, a + .15)) * (1 - ss(seg(t, b - .15, b + .1)));
    if (sa <= 0) return;
    const o = 30 * Math.sin(TAU * 2.1 * t), dip = (1 - sa) * -180;
    barSpoon(g, CX + 95 + o * .3, 440 + dip, CX + 25 + o, floorY - 40 + dip, sa);
  });
  const ma = ss(seg(t, PRESS[0] - .25, PRESS[0])) * (1 - ss(seg(t, PRESS[1] - .1, PRESS[1] + .2)));
  const press = Math.abs(Math.sin(Math.PI * 3 * seg(t, PRESS[0], PRESS[1])));
  if (ma > 0) muddler(g, CX + 10, floorY - 30 - press * 70 - (1 - ma) * 300, 560, ma);
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  rocks(g, CX, baseY, GW, GH, { color: col, core: '#FFFFFF', level: lvl, ice: false, orange: false, liqA: lerp(.6, .45, p2) });
  // mint and sugar at the bottom, crushed by the muddler
  const crush = ss(seg(t, PRESS[0], PRESS[1]));
  if (t >= LEAF2 - .1) leafBed(g, CX, floorY, GW * .36, 10, { t, t0: LEAF2 - .1, crush });
  sugarFall(g, CX, floorY, t, LEAF2 + .25);
  // ice: first to chill (out again), then to fill
  const cube = (x, y, s, r, a) => iceCube(g, x, y, s, r, '#CFE6F0', a);
  if (t >= ICE1 - .05 && t < ICE_OUT + .6) {
    const out = ei(seg(t, ICE_OUT, ICE_OUT + .45));
    [[-.18, .0], [.16, .06], [0, .14], [-.1, .26], [.14, .34]].forEach(([dx, dy], i) => {
      const k = ei(seg(t, ICE1 - .05 + i * .05, ICE1 + .2 + i * .05)), y = lerp(top - 500, floorY - 60 - dy * GH, k) - out * (500 + 60 * i);
      if (k > 0) cube(CX + dx * GW + out * (120 + 40 * i), y, 80, .3 * i + out * 3, 1 - out);
    });
  }
  if (t >= ICE2 - .05) {
    [[-.18, .02], [.16, .08], [-.02, .2], [.18, .32], [-.16, .42], [.04, .54], [-.12, .66], [.12, .76]].forEach(([dx, dy], i) => {
      const k = ei(seg(t, ICE2 - .05 + i * .04, ICE2 + .2 + i * .04)), y = lerp(top - 500, floorY - 70 - dy * GH * .82, k);
      if (k > 0) cube(CX + dx * GW, y, 78, .4 * i, 1);
    });
  }
  bubbles(g, CX, floorY - 10, ly, GW * .38, t, 22, p2);
  // the garnish
  const gl = back(seg(t, SLICE - .05, SLICE + .3), 1.4), gs = back(seg(t, SPRIG - .1, SPRIG + .25), 1.4), st = eo(seg(t, STRAW - .1, STRAW + .35));
  if (st > 0) straw(g, CX + 40 + (1 - st) * 300, top - 180 - (1 - st) * 300, CX - 20, floorY - 60, 1);
  if (gs > 0) sprig(g, CX - 70, top - 28 - (1 - clamp(gs)) * 200, 44, clamp(gs));
  if (gl > 0) limeWheel(g, CX + GW * .5 - 10, top + 10 - (1 - clamp(gl)) * 260, 66, { rot: .3, a: clamp(gl) });
  g.restore();
  stream(g, t, POUR2, POUR_COL, CX - 30, 460, Math.min(ly, floorY) - 2, 12);
  // step 1, "on mire le verre": a light passes across the crystal
  const m = seg(t, STEP[0] - .05, STEP[0] + .7);
  if (m > 0 && m < 1) { D.glow(g, lerp(CX - 200, CX + 200, ss(m)), baseY - GH * .5, 140, '#fff6e0', .3 * Math.sin(m * Math.PI)); D.sparkle(g, lerp(CX - 170, CX + 170, ss(m)), top + 10, 24 * Math.sin(m * Math.PI)); }
  if (t > SLICE && t < SLICE + .35) D.sparkle(g, CX + 190, top - 30, 28 * Math.sin(seg(t, SLICE, SLICE + .35) * Math.PI));
  let cur = -1;
  STEP.forEach((s, i) => {
    const on = t >= s; if (on) cur = i;
    T.floorMedallion(g, String(i + 1), CX + (i - 2.5) * 162, 1400, 46, { alpha: lift * (on ? 1 : .32), lit: flash(t, s, .6) + (on ? .25 : 0) });
  });
  if (cur >= 0) plainText(g, STEP_LBL[cur], CX, 1500, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, STEP[cur], STEP[cur] + .25)) });
  chapter(g, t, 'Le direct', 'TECHNIQUE', SC[3] + .3);
}

// ---------- 9 · balance: four roles ----------
function balance(g, t) {
  stage(g, { tint: MINT_L, a: .06 });
  const cy = 930, R = 255, b = ss(seg(t, BLEND[0], BLEND[1])), rot = .9 * ss(seg(t, BLEND[0], 90.5));
  const inA = ss(seg(t, SC[4] + .1, SC[4] + .7));
  const COL = [MINT_L, LIME, '#EDE6D6', '#E9D9A8'];
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 60, r0: R * 1.08, r1: R * 1.08 + 200 * eo(seg(t, SC[4] + .2, SC[4] + 1.2)), mode: 'lines', w: 1.3, alpha: .45 });
  D.gline(g, D.arcPts(CX, cy, R + 14, 0, TAU, 96), { w: 2.2 });
  for (let i = 0; i < 4; i++) {
    const span = TAU / 4, a0 = -Math.PI / 2 + i * span + rot;
    const p = eio(seg(t, WEDGE[i] - .05, WEDGE[i] + .35)); if (p <= 0) continue;
    const a1 = a0 + span * p, am = a0 + span / 2, rt = ROLE[i];
    const pop = 22 * Math.sin(Math.PI * seg(t, rt, rt + .7)) * (1 - b);
    const ox = Math.cos(am) * pop, oy = Math.sin(am) * pop;
    const pts = [[CX + ox, cy + oy], ...D.arcPts(CX + ox, cy + oy, R, a0, a1, 40), [CX + ox, cy + oy]];
    const c = mix(COL[i], MJ, b);
    g.save(); g.globalAlpha *= .93;
    const gr = g.createRadialGradient(CX - R * .2, cy - R * .3, 0, CX, cy, R * 1.1);
    gr.addColorStop(0, mix(c, '#FFFFF0', .35)); gr.addColorStop(1, mix(c, '#000000', .45));
    g.fillStyle = gr; g.fill(D.toPath(pts, true)); g.restore();
    D.gline(g, pts, { w: 2.2, alpha: 1 - b * .75, closed: true });
    if (t >= rt && b < 1) D.glow(g, CX + Math.cos(am) * R * .6, cy + Math.sin(am) * R * .6, 160, C.glowCol, .25 * flash(t, rt, .8) * (1 - b));
    const ia = ss(seg(t, WEDGE[i] + .2, WEDGE[i] + .5)) * (1 - b);
    plainText(g, ING[i], CX + ox + Math.cos(am) * R * .58, cy + oy + Math.sin(am) * R * .58 + 11, { size: 30, font: 'Josefin', weight: 600, color: i >= 2 ? '#3A1426' : C.ivory, track: 3, alpha: ia, shadow: i < 2 });
    const ra = ss(seg(t, rt - .05, rt + .3)) * (1 - ss(seg(t, BLEND[1], BLEND[1] + .3)));
    const dx = Math.cos(am), rr = R + 30;
    goldWord(g, ROLE_LBL[i], CX + dx * rr, cy + Math.sin(am) * rr + (Math.sin(am) < 0 ? -10 : 50), 44, ra, 'Italiana', dx > .3 ? 'left' : dx < -.3 ? 'right' : 'center');
  }
  g.restore();
  const tp = back(seg(t, TAV - .45, TAV));
  if (tp > 0) T.floorMedallion(g, '13%', CX, cy, 130 * clamp(tp, 0, 1.2), { sub: 'ALCOOL', lit: flash(t, TAV, .9) + .3 });
  ['Frais', 'Acidulé', 'Désaltérant'].forEach((w, i) => goldWord(g, w, CX + (i - 1) * 300, 1440, 54, ss(seg(t, TASTE[i] - .05, TASTE[i] + .3))));
  [-150, 150].forEach((dx, i) => { const a = ss(seg(t, TASTE[i + 1] - .05, TASTE[i + 1] + .3)); if (a > 0) D.sparkle(g, CX + dx, 1422, 8, { glow: .3, alpha: a }); });
  chapter(g, t, 'Équilibre', 'QUATRE RÔLES', SC[4] + .3);
}

// ---------- the film ----------
const ACT2 = [category, type, glassware, technique, balance];
export function renderFilm(g, t) {
  if (t < 3.05) ident(g, t, seg(t, .1, 2.9));
  else if (t < 3.75) { opening(g, t); const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, seg(t, 3.05, 3.75)); }
  else if (t < DOORS_A[1]) { opening(g, t); doorLeaves(g, seg(t, DOORS_A[0], DOORS_A[1] - .02)); }
  else if (t < CUT_C + .4) {
    legend(g, t); doorLeaves(g, 1 - seg(t, DOORS_A[1], DOORS_A[1] + .45));
    const x = ss(seg(t, CUT_C - .2, CUT_C + .4));
    if (x > 0) { const [c, h] = layer('cuba'); cubaAct(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); }
  }
  else if (t < SC[0]) { cubaAct(g, t); doorLeaves(g, seg(t, SC[0] - .35, SC[0] - .05)); }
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
  on('ml', '20 70 120 ml', 8.3, GARN - .7, [770, 960, 960, 1280]);
  on('title1', 'Mojito', TITLE + 1.0, DOORS_A[0], [300, 230, 780, 370]);
  on('jus', '« PETIT JUS » EN ESPAGNOL', JUS + .2, DOORS_A[0], [220, 395, 860, 440]);
  on('xvi', 'XVIe SIÈCLE', 19.9, CUT_B - .2, [240, 190, 840, 530]);
  on('drake', 'Francis Drake LE CORSAIRE', 20.2, CUT_B - .2, [250, 1340, 830, 1500]);
  on('draque', 'El Draque LA LÉGENDE · XVIe SIÈCLE', CUT_B + 1.0, CUT_C - .2, [220, 220, 860, 420]);
  on('rows', 'EAU-DE-VIE MENTHE CITRON VERT SUCRE', ROWS[3] + .25, CUT_C - .2, [260, 740, 820, 1170], true);
  on('cuba', 'CUBA', 31.3, CUT_D - .2, [240, 170, 840, 420]);
  on('y1929', '1929', Y1929 + .3, CUT_D - .2, [450, 470, 630, 650]);
  on('book', 'LIBRO DE Cocktail JUAN LASA', 32.0, CUT_D - .2, [310, 1000, 770, 1290]);
  on('bode', 'La Bodeguita del Medio LA HAVANE', BODE + .5, SC[0] - .35, [140, 1270, 940, 1430]);
  on('hem', 'Hemingway', HEM + .15, SC[0] - .35, [260, 250, 820, 360]);
  on('habit', 'UN HABITUÉ, DIT-ON', 40.8, SC[0] - .35, [260, 400, 820, 440], true);   // the voice's own words
  on('cat', 'Long drink CATÉGORIE', SC[0] + 1.6, SC[1] - .35, [250, 220, 830, 380]);
  on('ml120', '120 ml', ONETWENTY + .3, SC[1] - .35, [330, 1150, 760, 1350]);
  on('cl10', '10 cl', 45.0, SC[1] - .35, [600, 500, 760, 560]);
  on('type', 'All day TYPE', SC[1] + 1.6, SC[2] - .35, [300, 220, 780, 380]);
  on('frais', 'Frais', FRAIS + .35, SC[2] - .35, [380, 1330, 700, 1440]);
  on('heure', 'À TOUTE HEURE', FRAIS + .3, SC[2] - .35, [330, 1455, 750, 1500]);
  on('hb', 'Highball VERRERIE', SC[2] + 1.6, SC[3] - .35, [280, 220, 800, 380]);
  on('haut', 'HAUT DROIT', DROIT + .3, SC[3] - .35, [120, 940, 960, 1040], true);
  on('capa', '30 – 35 cl', 55.2, SC[3] - .35, [330, 1390, 750, 1480]);
  on('direct', 'Le direct TECHNIQUE', SC[3] + 1.6, SC[4] - .35, [280, 220, 800, 380]);
  STEP.forEach((s, i) => on('step' + i, STEP_LBL[i], s + .25, i < 5 ? STEP[i + 1] : SC[4] - .35, [200, 1470, 880, 1510], true));
  on('equil', 'Équilibre QUATRE RÔLES', SC[4] + 1.6, CLOSE[0], [260, 220, 820, 380]);
  ROLE.forEach((s, i) => on('role' + i, ING[i] + ' ' + ROLE_LBL[i], s + .3, BLEND[1] + .2, [40, 560, 1040, 1380]));
  on('taste', 'Frais Acidulé Désaltérant', TASTE[2] + .3, CLOSE[0], [100, 1380, 980, 1460], true);   // the subtitle's own words
  on('tav', '13% ALCOOL', TAV - .2, CLOSE[0], [410, 800, 670, 1060]);
  on('word', 'Knowtail L’ATELIER DU BARMAN', CLOSE[1], DUR, [200, 1210, 880, 1520]);
  on('health', 'L’abus d’alcool est dangereux pour la santé, à consommer avec modération.', OUTRO[1], DUR, [200, 1615, 880, 1685], true);
  return o;
}

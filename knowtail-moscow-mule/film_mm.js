// Knowtail Deco · « Moscow Mule » (1080×1920, 24 fps, 92 s).
// Voice-over: one ElevenLabs take plus two re-recorded lines (voix/*.mp3), cut into phrases by voix/cut.py and placed at
// voix/starts.json. Every beat below sits on a word of those phrases (voix/film_words.json, film time).
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import * as B from './engine/bulbs.js';
import { K, ground } from './knowtail.js';
import { coupe } from './glass.js';
const { C, seg, ss, eo, eio, ei, back, lerp, clamp, mix, rgba, TAU } = D;

export const W = 1080, H = 1920, DUR = 92.2;
const CX = W / 2;
const MM = '#E8CF8A', COP = '#C8703A', COP_L = '#F6B98A', COP_D = '#5A2612';
const LIMEJ = '#D8E89A', VOD = '#EAF2F6', GING = '#E9C878';

// ---------- subtitles: [end of speech, [[first word time, text]…]] ----------
const LINES = [
  [8.60, [[3.60, 'Quinze millilitres de citron vert.'], [5.74, 'Quarante de vodka.'], [7.10, 'Et cent de ginger beer.']]],
  [13.40, [[9.35, 'Le Moscow Mule…'], [10.70, 'la mule de Moscou.'], [12.24, 'Pourtant, il vient d’Amérique.']]],
  [20.97, [[14.58, 'Nous sommes à Los Angeles, en 1941.'], [17.51, 'John Martin détient la vodka Smirnoff,'], [19.53, 'mais les Américains n’en veulent pas.']]],
  [27.10, [[21.57, 'À Hollywood,'], [22.34, 'son ami Jack Morgan tient un pub.'], [24.88, 'Lui, c’est sa ginger beer'], [26.27, 'qui ne se vend pas.']]],
  [31.80, [[27.70, 'Deux stocks d’invendus,'], [28.92, 'un peu de citron vert…'], [30.00, 'et le cocktail serait né comme ça.']]],
  [37.78, [[33.12, 'Et la timbale en cuivre ?'], [34.61, 'Les légendes se contredisent :'], [36.28, 'personne ne sait vraiment.']]],
  [46.41, [[38.64, 'On raconte que John Martin'], [39.87, 'fait ensuite le tour des bars,'], [41.17, 'avec un appareil photo instantané.'], [43.44, 'Un cliché pour le barman,'], [44.64, 'un autre pour convaincre le bar suivant.']]],
  [51.50, [[47.67, 'Sa catégorie : long drink.'], [49.57, 'Cent cinquante-cinq millilitres de liquide.']]],
  [55.50, [[52.77, 'Son type : all day.'], [54.35, 'À boire à toute heure.']]],
  [60.62, [[56.78, 'Son verre : la mule.'], [58.57, 'Une timbale en cuivre,'], [59.46, 'qui garde le froid.']]],
  [67.74, [[61.88, 'Sa technique : le direct.'], [63.66, 'On remplit la timbale de glace,'], [65.31, 'on la rafraîchit à la cuillère de bar,'], [66.97, 'puis on l’égoutte.']]],
  [72.24, [[68.20, 'On verse les ingrédients,'], [69.39, 'on mélange…'], [70.29, 'et on garnit d’une tranche de citron vert.']]],
  [78.77, [[73.60, 'Son équilibre :'], [74.59, 'l’acidité du citron vert,'], [76.47, 'le piquant du gingembre,'], [77.70, 'la force de la vodka.']]],
  [83.75, [[79.52, 'Le résultat : un cocktail'], [80.62, 'frais, acidulé et épicé,'], [82.64, 'à treize pour cent d’alcool.']]],
];
export const SUBS = LINES.flatMap(([end, cards]) => cards.map(([a, x], i) => [a, +(i < cards.length - 1 ? cards[i + 1][0] - .06 : end + .1).toFixed(2), x]));

// ---------- beats (film time, on the words) ----------
const POUR = [[4.45, 5.25], [5.95, 6.70], [7.57, 8.70]];           // citron vert, vodka, ginger beer
const VOL = [15, 40, 100], TOTAL = 155, ML = ['15', '55', '155'], POUR_COL = [LIMEJ, VOD, GING];
const TITLE = 9.35, SHELL = [9.35, 10.35], MOSCOU = 10.92, GARN = 10.45, AMER = 12.30;
const DOORS_A = [13.80, 14.10];
const LA_T = Array.from({ length: 10 }, (_, i) => +(15.02 + i * .05).toFixed(2)), Y1941 = 15.94;
const CUT_B = 17.30, JOHN = 17.55, VODKA = 18.67, UNSOLD1 = 20.51, JACK = 22.84, GINGER = 25.55, UNSOLD2 = 26.69;
const STOCKS = 27.81, LIME = 29.20, BORN = 30.90;
const CUT_C = 32.70, LEG = 34.71, CONTRE = 35.23, NOBODY = 36.28;
const CUT_D = 38.20, CAM = 41.55, SHOT1 = 42.45, PIC1 = 43.46, SHOT2 = 44.64, PIC2 = 44.90;
const SC = [47.20, 52.30, 56.25, 61.40, 73.10];                  // category | type | glass | technique | balance
const CLOSE = [84.55, 85.05];
const V155 = 49.75;
const SPIN = [53.35, 54.70], HEURE = 54.94;
const CUIVRE = 59.08, FROID = 59.90;
const STEP = [63.75, 65.43, 67.07, 68.27, 69.51, 70.41];
const STEP_LBL = ['REMPLIR DE GLACE', 'RAFRAÎCHIR', 'ÉGOUTTER', 'VERSER', 'MÉLANGER', 'GARNIR'];
const ICE1 = 63.80, STIR1 = [65.43, 66.80], DRAIN = [67.07, 67.95];
const POUR2 = [[68.27, 68.60], [68.62, 68.98], [69.00, 69.48]], STIR2 = [69.55, 70.25], SLICE = 71.00;
const ROLE = [74.69, 76.55, 77.85], ING = ['CITRON VERT', 'GINGER BEER', 'VODKA'], ROLE_LBL = ['ACIDITÉ', 'PIQUANT', 'FORCE'];
const WEDGE = [73.75, 73.92, 74.09];
const BLEND = [79.60, 80.50], TASTE = [80.62, 81.20, 82.02], TAV = 82.60;
const WORD = 85.70, TAG = 86.70, OUTRO = [86.9, 87.5], OUT = [90.6, 91.7];

export function events() {
  const ev = [];
  ev.push({ t: 0.0, type: 'jingle' }, { t: 1.15, type: 'ting' }, { t: 3.05, type: 'doors_open' }, { t: 3.75, type: 'ice_drop' });
  POUR.forEach(([a, b], i) => ev.push({ t: a, type: 'pour', dur: b - a, i }, { t: a + .02, type: 'bulb', i, note: ['F5', 'A5', 'C6'][i], v: .32 }));
  ev.push({ t: POUR[2][0] + .1, type: 'fizz', dur: 2.2 });
  ev.push({ t: TITLE, type: 'title' }, { t: SHELL[1] - .1, type: 'join' }, { t: GARN, type: 'garnish' }, { t: AMER, type: 'strike' }, { t: AMER + .45, type: 'chime' });
  ev.push({ t: DOORS_A[0], type: 'doors_close' }, { t: DOORS_A[1], type: 'doors_open' });
  LA_T.forEach((t, i) => { if (i % 2 === 0) ev.push({ t, type: 'bulb', i: i / 2, note: ['C5', 'E5', 'G5', 'A5', 'C6'][i / 2], v: .36 }); });
  ev.push({ t: Y1941 - .3, type: 'badge' }, { t: CUT_B - .1, type: 'whoosh2' });
  ev.push({ t: JOHN, type: 'card' }, { t: VODKA, type: 'clink' }, { t: UNSOLD1, type: 'stamp' }, { t: JACK - .3, type: 'card' }, { t: GINGER, type: 'clink' }, { t: UNSOLD2, type: 'stamp' });
  ev.push({ t: LIME, type: 'pop' }, { t: BORN, type: 'swap' }, { t: CUT_C - .1, type: 'whoosh2' });
  ev.push({ t: LEG, type: 'row', i: 0 }, { t: LEG + .25, type: 'row', i: 1 }, { t: CONTRE, type: 'strike' }, { t: CONTRE + .2, type: 'strike' }, { t: NOBODY, type: 'chime' });
  ev.push({ t: CUT_D - .1, type: 'whoosh2' }, { t: CAM, type: 'card' }, { t: SHOT1, type: 'shutter' }, { t: SHOT2, type: 'shutter' }, { t: PIC1, type: 'slide' }, { t: PIC2, type: 'slide' });
  SC.forEach((b, i) => ev.push({ t: b - .35, type: 'doors_close' }, { t: b + .05, type: 'doors_open' }, { t: b - .4, type: 'fill', i }));
  ev.push({ t: V155, type: 'bulb', i: 0, note: 'A5', v: .4 }, { t: V155 + .25, type: 'limit' });
  ev.push({ t: SPIN[0], type: 'clock', dur: SPIN[1] - SPIN[0] }, { t: SPIN[1], type: 'chime' });
  ev.push({ t: SC[2] + .1, type: 'glass_set' }, { t: CUIVRE, type: 'sheen' }, { t: FROID, type: 'chime' });
  STEP.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['C5', 'D5', 'F5', 'G5', 'A5', 'C6'][i], v: .42, step: true }));
  ev.push({ t: ICE1, type: 'ice_drop' }, { t: DRAIN[0], type: 'drain' }, { t: SLICE, type: 'garnish' });
  [STIR1, STIR2].forEach(([a, b]) => ev.push({ t: a, type: 'stir', dur: b - a }));
  POUR2.forEach(([a, b], i) => ev.push({ t: a, type: 'pour', dur: b - a, i }));
  ev.push({ t: POUR2[2][0] + .1, type: 'fizz', dur: 1.8 });
  WEDGE.forEach((t, i) => ev.push({ t, type: 'wedge', i }));
  ROLE.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['G5', 'A5', 'C6'][i], v: .38 }));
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

// ---------- the copper mug ----------
// copper 0..1: the metal closes over the glass-like body from the base up. al: opacity of the metal (low = the drink shows through).
const mugHalf = (Wd, k) => Wd * (.5 + .04 * Math.sin(Math.PI * k) - .075 * k * k);
const mugLevelY = (baseY, Hh, level) => baseY - Hh * .05 - Hh * .85 * level;
function mug(g, cx, baseY, Wd, Hh, o = {}) {
  const { copper = 1, al = 1, level = 0, col = MM, t = 0, fizz = 0, inside = null, frost = 0, front = null } = o;
  const top = baseY - Hh, ry = Wd * .085, body = [], n = 28;
  for (let i = 0; i <= n; i++) body.push([cx - mugHalf(Wd, i / n), lerp(top, baseY, i / n)]);
  const hb = mugHalf(Wd, 1); body.push(...D.arcPts(cx, baseY, hb, Math.PI, 0, 28, ry * .9));
  for (let i = n; i >= 0; i--) body.push([cx + mugHalf(Wd, i / n), lerp(top, baseY, i / n)]);
  const bodyP = D.toPath(body, true), cg = (x0, x1) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, COP_D); q.addColorStop(.16, COP); q.addColorStop(.3, COP_L); q.addColorStop(.42, COP); q.addColorStop(.75, mix(COP, COP_D, .55)); q.addColorStop(.92, mix(COP, COP_L, .3)); q.addColorStop(1, COP_D); return q; };
  g.save(); g.translate(cx, baseY + ry * 1.2); g.scale(1, .16); D.glow(g, 0, 0, Wd * .9, '#000000', .7); g.restore();
  D.glow(g, cx, baseY - Hh * .5, Wd * 1.15, COP, .16);
  // handle
  const hx = cx + Wd * .47, hy = top + Hh * .46, arc = r => D.arcPts(hx, hy, Wd * .3 + r, -Math.PI / 2, Math.PI / 2, 32, Hh * .29 + r);
  const ma = al * ss(copper);
  if (ma > 0) { g.save(); g.globalAlpha *= ma; g.lineWidth = Wd * .1; g.strokeStyle = cg(hx - Wd * .05, hx + Wd * .36); g.stroke(D.toPath(arc(0))); g.restore(); }
  D.gline(g, arc(Wd * .05), { w: 2.2 }); D.gline(g, arc(-Wd * .05), { w: 2 });
  // inside of the mug, then what it holds
  const rim = D.arcPts(cx, top, Wd * .5, 0, TAU, 64, ry);
  g.save(); g.fillStyle = rgba('#1A0A08', .55); g.fill(D.toPath(rim, true)); if (ma > 0 && copper >= 1) { g.globalAlpha *= ma; g.fillStyle = cg(cx + Wd * .55, cx - Wd * .55); g.fill(D.toPath(rim, true)); g.fillStyle = 'rgba(30,8,4,.5)'; g.fill(D.toPath(rim, true)); g.globalAlpha /= ma; } g.fillStyle = rgba(COP, .10); g.fill(bodyP); g.restore();
  D.gline(g, D.arcPts(cx, top, Wd * .5, Math.PI, TAU, 40, ry), { w: 2 });
  g.save();
  const clip = new Path2D(); clip.addPath(bodyP); clip.rect(cx - Wd * .47, top - 900, Wd * .94, 900 + ry * .3); g.clip(clip);
  if (level > .002) {
    const ly = mugLevelY(baseY, Hh, level), k = (ly - top) / Hh, hw = mugHalf(Wd, k) * .97;
    const gr = g.createLinearGradient(0, ly, 0, baseY); gr.addColorStop(0, mix(col, '#ffffff', .3)); gr.addColorStop(1, mix(col, '#5A3A10', .4));
    g.save(); g.globalAlpha *= .72; g.fillStyle = gr; g.beginPath(); g.ellipse(cx, ly, hw, ry * .85, 0, Math.PI, TAU, true); g.lineTo(cx + hw, baseY + ry); g.lineTo(cx - hw, baseY + ry); g.closePath(); g.fill(); g.restore();
    if (inside) inside();
    g.save(); g.globalAlpha *= .5; g.fillStyle = mix(col, '#ffffff', .4); g.fill(D.toPath(D.arcPts(cx, ly, hw, 0, TAU, 48, ry * .85), true)); g.restore();
    D.gline(g, D.arcPts(cx, ly, hw, .05, Math.PI - .05, 40, ry * .85), { w: 1.4, color: '#FFF6DA' });
    bubbles(g, cx, baseY - 20, ly, Wd * .38, t, 26, fizz);
  } else if (inside) inside();
  g.restore();
  // the metal
  if (copper > .001) {
    const cy = lerp(baseY + ry * 1.1, top, copper);
    g.save(); g.beginPath(); g.rect(cx - Wd, cy - (copper >= 1 ? 2 : 0), Wd * 2, baseY - cy + ry * 2); g.clip(); g.globalAlpha *= al;
    // front wall only: its upper edge is the near half of the rim
    const wp = D.arcPts(cx, top, Wd * .5, Math.PI, 0, 40, ry); for (let i = 0; i <= n; i++) wp.push([cx + mugHalf(Wd, i / n), lerp(top, baseY, i / n)]);
    wp.push(...D.arcPts(cx, baseY, hb, 0, Math.PI, 28, ry * .9)); for (let i = n; i >= 0; i--) wp.push([cx - mugHalf(Wd, i / n), lerp(top, baseY, i / n)]);
    const wallP = D.toPath(wp, true); g.fillStyle = cg(cx - Wd * .54, cx + Wd * .54); g.fill(wallP); g.clip(wallP);
    // hammered facets, bands and an engraved fan
    for (let r = 0; r < 13; r++) for (let c = 0; c < 15; c++) {
      const x = cx + (c - 7 + (r % 2) * .5) * Wd * .075, y = top + ry + (r + .5) * Hh / 13.2;
      g.beginPath(); g.ellipse(x, y, Wd * .03, Wd * .026, 0, 0, TAU); g.fillStyle = rgba(D.hash(r * 17 + c) > .5 ? COP_L : COP_D, .13); g.fill();
    }
    const band = (y, w) => D.gline(g, D.arcPts(cx, y, Wd * .56, Math.PI - .02, .02, 40, ry), { w });
    band(top + Hh * .1, 3); band(top + Hh * .125, 1.2); band(baseY - Hh * .1, 3);
    D.fan(g, cx, top + Hh * .62, Wd * .15, { a0: Math.PI, a1: TAU, ribs: 9, fill: COP_D, ring: .3 });
    if (frost > 0) {
      const q = g.createLinearGradient(0, top, 0, baseY); q.addColorStop(0, rgba('#DDF3FF', .55 * frost)); q.addColorStop(.7, rgba('#DDF3FF', .12 * frost)); q.addColorStop(1, rgba('#DDF3FF', 0)); g.fillStyle = q; g.fill(wallP);
      for (let i = 0; i < 46; i++) { const x = cx + (D.hash(i * 3.3) - .5) * Wd, y = top + ry + D.hash(i * 7.1) * Hh * .8; g.beginPath(); g.ellipse(x, y, 3 + 4 * D.hash(i), 4 + 6 * D.hash(i + 9), 0, 0, TAU); g.fillStyle = rgba('#F2FBFF', .5 * frost); g.fill(); }
    }
    g.restore();
    if (copper < 1) D.gline(g, D.arcPts(cx, cy, Wd * .5, Math.PI, 0, 40, ry), { w: 3, glow: 1 });
  }
  D.gline(g, D.arcPts(cx, top, Wd * .5, 0, Math.PI, 40, ry), { w: 3, sheen: .6 });
  for (const s of [-1, 1]) { const e = []; for (let i = 0; i <= n; i++) e.push([cx + s * mugHalf(Wd, i / n), lerp(top, baseY, i / n)]); D.gline(g, e, { w: 2.4 }); }
  D.gline(g, D.arcPts(cx, baseY, hb, 0, Math.PI, 28, ry * .9), { w: 2.6 });
  if (front) front();
  return { top };
}
// ice: cubes drop at t0 and pile above the rim. out 0..1 drains nothing but melt water
const PILE = [[-.24, .10], [.2, .12], [-.02, .22], [.24, .33], [-.22, .36], [.02, .48], [-.24, .6], [.22, .58], [0, .72], [-.2, .84], [.2, .85], [.02, .97]];
function iceFill(g, cx, baseY, Wd, Hh, t, t0, s = .25) {
  PILE.forEach(([dx, dy], i) => { const k = ei(seg(t, t0 + i * .035, t0 + .28 + i * .035)); if (k > .001) iceCube(g, cx + dx * Wd, lerp(baseY - Hh - 700, baseY - dy * Hh * .98 - 10, k), Wd * s, .4 * i, '#CFE6F0', 1); });
}

// ---------- 2 · the recipe, poured ----------
function fillAt(t, P) { let ml = 0; P.forEach(([a, b], i) => { ml += ss(seg(t, a, b)) * VOL[i]; }); return ml / TOTAL * .9; }
const drinkCol = (t, P) => mix(mix(LIMEJ, '#E4EBC4', ss(seg(t, P[1][0], P[1][1]))), MM, ss(seg(t, P[2][0], P[2][1])));
function opening(g, t) {
  bg(g); g.save(); zoom(g, CX, 1150, lerp(1, 1.05, ss(seg(t, 3.3, 13.8))));
  D.sunburst(g, CX, 1180, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(COP_L, .06) });
  D.chevrons(g, 0, W, 1520, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .35) });
  D.archFrame(g, CX, 1500, 860, 1020, { rings: 3, gap: 14, steps: 3, crown: 'round', fill: rgba(C.ink, .7) });
  D.gline(g, [[CX - 340, 1470], [CX + 340, 1470]], { w: 3 }); D.gline(g, [[CX - 310, 1482], [CX + 310, 1482]], { w: 1.2 });
  const cx = CX - 40, baseY = 1420, Wd = 420, Hh = 500, lift = ss(seg(t, 3.35, 3.9)), lvl = fillAt(t, POUR), ly = mugLevelY(baseY, Hh, lvl);
  stream(g, t, POUR, POUR_COL, cx - 40, 560, Math.min(ly, baseY - 30), 15);
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  const cop = eio(seg(t, SHELL[0], SHELL[1])), gl = back(seg(t, GARN - .05, GARN + .3), 1.4);
  mug(g, cx, baseY, Wd, Hh, { copper: cop, level: lvl, col: drinkCol(t, POUR), t, fizz: ss(seg(t, POUR[2][0], POUR[2][0] + .5)), inside: () => iceFill(g, cx, baseY, Wd, Hh, t, 3.65) });
  if (gl > .001) limeWheel(g, cx - Wd * .36, baseY - Hh - 6 - (1 - clamp(gl)) * 260, 82, { rot: .3, a: clamp(gl) });
  g.restore();
  if (cop > .001 && cop < 1) D.glow(g, cx, lerp(baseY, baseY - Hh, cop), 300, COP_L, .3);
  if (t > GARN && t < GARN + .4) D.sparkle(g, cx - 220, baseY - Hh - 70, 32 * Math.sin(seg(t, GARN, GARN + .4) * Math.PI));
  if (t > SHELL[1] && t < SHELL[1] + .5) D.sparkle(g, cx - 120, baseY - Hh * .75, 40 * Math.sin(seg(t, SHELL[1], SHELL[1] + .5) * Math.PI));
  const ga = lift * (1 - ss(seg(t, TITLE - .35, TITLE)));
  ML.forEach((ml, i) => {
    const y = 1330 - i * 130, s = POUR[i][0], on = t >= s ? (t < s + .18 ? 1.6 - (t - s) / .18 * .6 : 1) : 0, x = 128;
    g.save(); g.globalAlpha *= ga; if (on > 0) D.glow(g, x + 10, y, 46, C.bulb, .45 * Math.min(1, on));
    g.beginPath(); g.arc(x + 10, y, 11, 0, TAU); g.fillStyle = on > 0 ? mix(C.bulb, '#ffffff', clamp(on - 1, 0, .6)) : '#2a1a12'; g.fill(); g.strokeStyle = C.gold2; g.lineWidth = 2; g.stroke(); g.restore();
    T.goldText(g, ml, x + 36, y + 14, { size: 40, font: 'Italiana', alpha: ga * (on > 0 ? 1 : .45), shadow: false, align: 'left' });
  });
  T.goldText(g, 'ml', 164, 1400, { size: 26, font: 'Josefin', weight: 600, alpha: ga * .7, shadow: false, align: 'left' });
  g.restore();
  T.titleBar(g, 'Moscow Mule', CX, 290, { p: seg(t, TITLE, TITLE + 1.1), size: 100, track: 2, sheen: lerp(-.2, 1.2, seg(t, 12.4, 13.2)), wings: false, pad: 60 });
  const sw = ss(seg(t, AMER + .3, AMER + .6)), ma = ss(seg(t, MOSCOU - .2, MOSCOU + .15));
  plainText(g, 'LA MULE DE MOSCOU', CX, 425, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 9, alpha: ma * (1 - sw) });
  if (sw < 1) { g.save(); g.globalAlpha *= 1 - sw; strike(g, CX + 40, 416, CX + 245, 410, eo(seg(t, AMER - .05, AMER + .25))); g.restore(); }
  plainText(g, 'LA MULE D’AMÉRIQUE', CX, 425, { size: 34, font: 'Josefin', weight: 600, color: C.gold2, track: 9, alpha: sw });
}

// ---------- 3 · Los Angeles, 1941; the two unsold stocks ----------
let LSIGN = null;
function losAngeles(g, t) {
  bg(g);
  D.sunburst(g, CX, 1150, { rays: 60, r0: 0, r1: 1700, mode: 'wedges', colorA: rgba('#E0703A', .1) });
  const a = ss(seg(t, 14.1, 14.8)), base = 1330;
  const sky = g.createLinearGradient(0, 700, 0, base); sky.addColorStop(0, 'rgba(224,112,58,0)'); sky.addColorStop(1, 'rgba(224,112,58,.38)'); g.fillStyle = sky; g.fillRect(0, 700, W, base - 700);
  g.save(); g.globalAlpha *= a;
  D.glow(g, CX, 1120, 420, '#F0A050', .35); g.beginPath(); g.arc(CX, 1130, 210, 0, TAU); g.fillStyle = 'rgba(244,178,90,.55)'; g.fill(); D.gline(g, D.arcPts(CX, 1130, 210, Math.PI, TAU, 48), { w: 2 });
  for (const [x, s] of [[190, 1], [890, -1]]) D.beam(g, x, base, -Math.PI / 2 + s * (.25 + .16 * Math.sin(t * .9 + s)), 900, 120, .2);
  const hill = (y, amp, ph, c) => { const p = [[-20, base + 40]]; for (let x = -20; x <= W + 20; x += 20) p.push([x, y - amp * (Math.sin(x / 190 + ph) + .5 * Math.sin(x / 83 + ph * 2))]); p.push([W + 20, base + 40]); g.fillStyle = c; g.fill(D.toPath(p, true)); D.gline(g, p.slice(1, -1), { w: 1.4, alpha: .6 }); };
  hill(1190, 46, 1.2, '#3A1426'); hill(1255, 26, 3.4, '#32101F');
  const bld = (x, w, h, st) => { const p = [[x - w / 2, base], [x - w / 2, base - h]]; for (let i = 1; i <= st; i++) p.push([x - w / 2 * (1 - i * .24), base - h - (i - 1) * 46], [x - w / 2 * (1 - i * .24), base - h - i * 46]); const m = p.map(([a0, b0]) => [2 * x - a0, b0]).reverse(), q = [...p, ...m]; D.airbrush(g, q, { base: '#2A0E1C', dir: -2.3, rim: 1.4 }); D.gline(g, q, { w: 1.3, alpha: .7 });
    for (let r = 0; r < Math.floor(h / 34) - 1; r++) for (let c = 0; c < 3; c++) if (D.hash(x + r * 7 + c * 3) > .4) { g.fillStyle = rgba(C.bulb, .85); g.fillRect(x - w * .3 + c * w * .27, base - h + 20 + r * 34, 8, 15); } };
  bld(250, 130, 190, 1); bld(CX, 170, 300, 3); bld(800, 140, 220, 2); bld(400, 100, 140, 1); bld(680, 100, 130, 1);
  for (const [px, ph, l] of [[90, 480, 1], [170, 360, .8], [985, 520, 1.05], [900, 350, .8]]) {
    const sway = Math.sin(t * 1.1 + px) * 6, tp = [px + 24 * l + sway, base - ph]; const tr = []; for (let i = 0; i <= 16; i++) tr.push([px + (24 * l + sway) * (i / 16) ** 2, base - ph * i / 16]); D.gline(g, tr, { w: 10 * l, color: '#1A0810' }); D.gline(g, tr, { w: 1.4, alpha: .6 });
    for (let i = 0; i < 9; i++) { const an = Math.PI + i * Math.PI / 8, L = 118 * l, q = []; for (let k = 0; k <= 10; k++) { const f = k / 10; q.push([tp[0] + Math.cos(an) * L * f, tp[1] + Math.sin(an) * L * f * .7 + 70 * l * f * f]); } D.gline(g, q, { w: 9 * l, color: '#1A0810' }); D.gline(g, q, { w: 1.6, alpha: .85 }); }
  }
  D.gline(g, [[0, base], [W, base]], { w: 3 }); D.gline(g, [[0, base + 13], [W, base + 13]], { w: 1.2 }); g.restore();
  LSIGN = LSIGN || B.buildSign('LOS ANGELES', { size: 200, spacing: 20 }); const s = 900 / LSIGN.w;
  B.drawSign(g, LSIGN, CX - LSIGN.w * s / 2, 260, s, { lit: B.litSequence(t, LA_T, { chaseFrom: 16.2, chaseSpeed: 14 }) });
  const bp = seg(t, Y1941 - .35, Y1941 + .25); if (bp > 0) T.yearBadge(g, '1941', CX, 620, 125, { p: bp });
}
function crate(g, x, base, w, label, col, t, t0, amber) {
  const k = eo(seg(t, t0, t0 + .5)); if (k <= .001) return;
  const h = w * .46; g.save(); g.globalAlpha *= clamp(k * 1.5); g.translate(0, (1 - k) * 120);
  for (let i = 0; i < 4; i++) {
    const bx = x + (i - 1.5) * w * .225, bt = base - h - w * .34, r = w * .085, n = w * .032;
    const p = [[bx - r, base - h * .6], [bx - r, bt + w * .2], [bx - n, bt + w * .1], [bx - n, bt], [bx + n, bt], [bx + n, bt + w * .1], [bx + r, bt + w * .2], [bx + r, base - h * .6]];
    D.airbrush(g, p, { base: col, dir: -2.3 }); D.gline(g, p, { w: 1.6 }); g.fillStyle = amber ? '#8E1F3A' : C.gold1; g.fillRect(bx - n * 1.3, bt - w * .03, n * 2.6, w * .05);
  }
  for (let r = 0; r < 3; r++) { const y = base - h + r * h / 3, q = D.rectPts(x - w / 2, y + 2, w, h / 3 - 4), gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, '#5A3418'); gr.addColorStop(.4, '#9A6636'); gr.addColorStop(1, '#4A2A12'); g.fillStyle = gr; g.fill(D.toPath(q, true)); D.gline(g, q, { w: 1.4 }); }
  for (const s of [-1, 1]) { g.fillStyle = '#4A2A12'; g.fillRect(x + s * w * .46 - w * .025, base - h, w * .05, h); }
  if (label) { const lb = D.rectPts(x - w * .37, base - h * .72, w * .74, h * .44); g.fillStyle = '#F6EBDD'; g.fill(D.toPath(lb, true)); D.gline(g, lb, { w: 1.6 });
  plainText(g, label, x, base - h * .5 + w * .033, { size: w * .095, font: 'Josefin', weight: 600, color: K.accentD, track: 2, shadow: false }); }
  g.restore();
}
function stamp(g, x, y, t, t0) {
  const k = seg(t, t0 - .05, t0 + .16); if (k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(-.16); const s = lerp(1.9, 1, eo(k)); g.scale(s, s); g.globalAlpha *= k;
  g.fillStyle = 'rgba(30,4,12,.8)'; g.fillRect(-160, -46, 320, 88); g.strokeStyle = '#F06A7E'; g.lineWidth = 6; g.strokeRect(-160, -46, 320, 88); g.lineWidth = 2; g.strokeRect(-149, -35, 298, 66);
  plainText(g, 'INVENDU', 0, 18, { size: 54, font: 'Josefin', weight: 600, color: '#FF8A9B', track: 6, shadow: false }); g.restore();
}
function stocks(g, t) {
  stage(g, { tint: COP_L, a: .06 });
  const base = 1330, m = eio(seg(t, BORN - .5, BORN)), lx = lerp(280, CX, m), rx = lerp(800, CX, m), sc = 1 - .75 * m, al = 1 - ss(seg(t, BORN - .25, BORN));
  D.gline(g, [[60, base + 6], [W - 60, base + 6]], { w: 3 }); D.gline(g, [[90, base + 19], [W - 90, base + 19]], { w: 1.2 });
  if (al > .001) {
    [[lx, 'VODKA', '#7FB0C4', JOHN + .3, UNSOLD1, false, 1], [rx, 'GINGER BEER', '#B9772E', JACK, UNSOLD2, true, 1]].forEach(([x, l, c, t0, st, am, la]) => {
      g.save(); g.globalAlpha *= al * la; zoom(g, x, base, sc);
      if (t >= STOCKS) D.glow(g, x, base - 260, 330, C.glowCol, .35 * flash(t, STOCKS, 1));
      crate(g, x, base - 196, 400, '', c, t, t0 + .25, am); crate(g, x, base, 420, l, c, t, t0, am); stamp(g, x, base - 210, t, st); g.restore();
    });
    const na = 1 - ss(seg(t, BORN - .6, BORN - .3)); g.save(); g.globalAlpha *= na;
    T.titleBar(g, 'John Martin', 280, 500, { p: seg(t, JOHN, JOHN + .9), size: 56, track: 1, sub: 'LA VODKA', subSize: 22, sheen: .45, wings: false, pad: 38 });
    T.titleBar(g, 'Jack Morgan', 800, 500, { p: seg(t, JACK - .3, JACK + .6), size: 56, track: 1, sub: 'LE PATRON DE PUB', subSize: 17, sheen: .45, wings: false, pad: 38 }); g.restore();
  }
  const lk = back(seg(t, LIME, LIME + .4), 1.4), lo = ss(seg(t, BORN, BORN + .2));
  if (lk > .001 && lo < 1) limeWheel(g, CX, lerp(300, 820, clamp(lk)) + lerp(0, 160, m), 95, { rot: t * .5, a: clamp(lk) * (1 - lo) });
  const bk = back(seg(t, BORN - .05, BORN + .45), 1.3);
  if (bk > .001) {
    g.save(); g.globalAlpha *= clamp(bk); zoom(g, CX, base, bk); D.glow(g, CX, base - 230, 620, C.glowCol, .3 + .4 * flash(t, BORN, .9));
    D.sunburst(g, CX, base - 230, { rays: 60, r0: 330, r1: 330 + 230 * eo(seg(t, BORN, BORN + .8)), mode: 'lines', w: 1.6, alpha: .6 });
    mug(g, CX - 40, base - 20, 400, 480, { level: .9, t, inside: () => iceFill(g, CX - 40, base - 20, 400, 480, 99, 0) }); limeWheel(g, CX - 184, base - 506, 78, { rot: .3 }); g.restore();
  }
}
function stocksAct(g, t) { const x = ss(seg(t, CUT_B - .2, CUT_B + .3)); if (x < 1) losAngeles(g, t); if (x > 0) { const [c, h] = layer('stocks'); stocks(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); } }

// ---------- 4 · the mug nobody can explain; the photo tour ----------
function riddle(g, t) {
  stage(g, { tint: COP_L, a: .06 });
  chapter(g, t, 'La timbale', 'D’OÙ VIENT-ELLE ?', CUT_C + .1);
  const base = 1360, dk = ss(seg(t, NOBODY - .1, NOBODY + .4));
  D.gline(g, [[130, base + 26], [W - 130, base + 26]], { w: 3 }); D.gline(g, [[160, base + 39], [W - 160, base + 39]], { w: 1.2 });
  mug(g, CX - 30, base, 380, 450, { t });
  [[250, LEG, 'LÉGENDE 1', -.06], [830, LEG + .25, 'LÉGENDE 2', .06]].forEach(([x, t0, l, r], i) => {
    const k = back(seg(t, t0 - .05, t0 + .35), 1.3); if (k <= .001) return;
    const push = 26 * Math.sin(Math.PI * seg(t, CONTRE, CONTRE + .5)) * (i ? -1 : 1);
    g.save(); g.globalAlpha *= clamp(k) * (1 - .6 * dk); g.translate(x + push, 640); g.rotate(r); g.scale(k, k);
    const c = D.rectPts(-165, -90, 330, 180); g.fillStyle = rgba(C.panelB, .92); g.fill(D.toPath(c, true)); D.gline(g, c, { w: 2.2 }); D.gline(g, D.rectPts(-153, -78, 306, 156), { w: 1 });
    plainText(g, l, 0, 13, { size: 36, font: 'Josefin', weight: 600, color: C.ivory, track: 4 }); strike(g, -140, 58, 140, -58, eo(seg(t, CONTRE + .1 + i * .2, CONTRE + .45 + i * .2))); g.restore();
  });
  const q = back(seg(t, NOBODY - .05, NOBODY + .4), 1.4);
  if (q > .001) { D.glow(g, CX - 30, 760, 300, C.glowCol, .3 + .3 * flash(t, NOBODY, .8)); g.save(); g.translate(CX - 30, 830); g.scale(q, q); goldWord(g, '?', 0, 0, 280, clamp(q), 'DMSerif'); g.restore(); }
}
function photo(g, x, y, s, rot, t, dev) {   // an instant print: a bartender raising the copper mug
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); D.glow(g, 0, 20, 300, '#000000', .5);
  g.fillStyle = '#F6EFE2'; g.fillRect(-170, -200, 340, 410); g.save(); g.beginPath(); g.rect(-148, -178, 296, 300); g.clip(); g.fillStyle = '#2B0F1D'; g.fillRect(-148, -178, 296, 300);
  D.sunburst(g, 0, -20, { rays: 40, r0: 0, r1: 300, mode: 'wedges', colorA: rgba(C.gold1, .16) });
  const sk = '#D9A06E';
  D.airbrush(g, [[-92, 130], [-84, 40], [-30, 14], [30, 14], [84, 40], [92, 130]], { base: '#F1E6D4', dir: -2.3 });          // shirt
  D.airbrush(g, [[-62, 130], [-56, 26], [-14, 20], [0, 74], [14, 20], [56, 26], [62, 130]], { base: '#6A1A36', dir: -2.3 });   // waistcoat
  g.fillStyle = sk; g.fillRect(-15, -14, 30, 40); g.beginPath(); g.ellipse(0, -48, 39, 48, 0, 0, TAU); g.fill();
  g.fillStyle = '#1E0A10'; g.beginPath(); g.ellipse(0, -76, 42, 27, 0, Math.PI, TAU); g.lineTo(40, -58); g.lineTo(26, -74); g.lineTo(-30, -74); g.lineTo(-40, -56); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-22, -28); g.quadraticCurveTo(0, -40, 22, -28); g.quadraticCurveTo(0, -30, -22, -28); g.fill(); for (const e of [-14, 14]) { g.beginPath(); g.arc(e, -52, 4, 0, TAU); g.fill(); }
  g.strokeStyle = '#7A2A2A'; g.lineWidth = 3; g.beginPath(); g.arc(0, -26, 12, .3, Math.PI - .3); g.stroke();
  g.fillStyle = C.gold1; g.beginPath(); g.moveTo(-22, 12); g.lineTo(0, 22); g.lineTo(22, 12); g.lineTo(22, 34); g.lineTo(0, 24); g.lineTo(-22, 34); g.closePath(); g.fill();
  g.lineCap = 'round'; g.strokeStyle = '#F1E6D4'; g.lineWidth = 30; g.beginPath(); g.moveTo(78, 62); g.lineTo(110, 20); g.lineTo(96, -24); g.stroke(); g.fillStyle = sk; g.beginPath(); g.arc(94, -34, 17, 0, TAU); g.fill();
  mug(g, 88, -36, 62, 72, { t });
  g.fillStyle = rgba('#D8CDB8', 1 - dev); g.fillRect(-148, -178, 296, 300); g.restore(); D.gline(g, D.rectPts(-170, -200, 340, 410), { w: 2 }); D.gline(g, D.rectPts(-148, -178, 296, 300), { w: 1.4 }); g.restore();
}
function camera(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s); D.glow(g, 0, 30, 380, '#000000', .5);
  const box = (a, c) => { D.airbrush(g, a, { base: c, dir: -2.3 }); D.gline(g, a, { w: 2.2, closed: true }); };
  box([[-210, -110], [-190, -130], [190, -130], [210, -110], [210, 130], [-210, 130]], '#5A2E1E'); box(D.rectPts(-210, 96, 420, 34), '#B9A98C'); box(D.rectPts(-70, -176, 140, 46), '#B9A98C');
  box([[-190, -130], [-190, -210], [-90, -210], [-90, -130]], '#D9CDB6'); D.sunburst(g, -140, -170, { rays: 24, r0: 6, r1: 38, mode: 'lines', w: 1.4 });
  for (const r of [104, 88, 70]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = r === 88 ? '#2A1410' : '#160A0A'; g.fill(); D.gline(g, D.arcPts(0, 0, r, 0, TAU, 64), { w: 2.2 }); }
  const gr = g.createRadialGradient(-20, -24, 4, 0, 0, 58); gr.addColorStop(0, '#BFE0EA'); gr.addColorStop(.4, '#3A6A7E'); gr.addColorStop(1, '#0A1A22'); g.beginPath(); g.arc(0, 0, 56, 0, TAU); g.fillStyle = gr; g.fill(); D.gline(g, D.arcPts(0, 0, 56, 0, TAU, 48), { w: 1.8 });
  g.beginPath(); g.arc(150, -90, 15, 0, TAU); g.fillStyle = '#A41F3E'; g.fill(); D.gline(g, D.arcPts(150, -90, 15, 0, TAU, 24), { w: 1.6 }); g.restore();
}
function tour(g, t) {
  stage(g, { tint: COP_L, a: .06 });
  T.titleBar(g, 'Le tour des bars', CX, 300, { p: seg(t, CUT_D + .1, CUT_D + 1.3), size: 88, track: 1, sub: 'ON RACONTE…', subSize: 26, sheen: .45, wings: false, pad: 56 });
  // the little row of bars he visits, lit one after the other
  for (let i = 0; i < 5; i++) {
    const x = 156 + i * 192, a = ss(seg(t, CUT_D + .2, CUT_D + .7)) * (1 - .0), on = seg(t, 39.87 + i * .26, 40.05 + i * .26); g.save(); g.globalAlpha *= a;
    const p = D.stepArchPts(x, 620, 150, 150, { steps: 2, crown: 'round' }); g.fillStyle = mix('#2A0E1C', '#7A3A1C', on); g.fill(D.toPath(p, true)); if (on > 0) D.glow(g, x, 560, 110, C.bulb, .35 * on); D.gline(g, p, { w: 1.8 });
    plainText(g, 'BAR', x, 575, { size: 28, font: 'Josefin', weight: 600, color: on > .5 ? '#FFE9B8' : C.gold1, track: 4, alpha: .5 + .5 * on, shadow: false }); g.restore();
  }
  D.gline(g, [[60, 634], [W - 60, 634]], { w: 2 });
  const ma = ss(seg(t, CUT_D + .2, CUT_D + .7)) * (1 - ss(seg(t, CAM - .25, CAM + .05)));   // what he brings to every bar
  if (ma > .001) { g.save(); g.globalAlpha *= ma; D.gline(g, [[210, 1376], [W - 210, 1376]], { w: 3 }); bottle(g, CX - 200, 1350, 430, 'VODKA', '#7FB0C4'); mug(g, CX + 90, 1350, 300, 350, { t, level: .9, inside: () => iceFill(g, CX + 90, 1350, 300, 350, 99, 0) }); limeWheel(g, CX - 18, 996, 58, { rot: .3 }); g.restore(); }
  const ck = back(seg(t, CAM - .1, CAM + .4), 1.2), cy = 860;
  // prints come out from under the camera, then slide to their owner
  [[SHOT1, PIC1, 290, -.07], [SHOT2, PIC2, 790, .07]].forEach(([s, m, x, r]) => { const e = eo(seg(t, s + .1, s + .5)), k = eio(seg(t, m, m + .5)); if (e > .001) photo(g, lerp(CX, x, k), lerp(lerp(cy, 1090, e), 1230, k), lerp(.7, 1, k), r * k, t, ss(seg(t, s + .4, s + 1.1))); });
  if (ck > .001) { g.save(); g.globalAlpha *= clamp(ck); camera(g, CX, cy, .95 * ck, t); g.restore(); }
  plainText(g, 'POUR LE BARMAN', 290, 1493, { size: 31, font: 'Josefin', weight: 600, color: K.rose, track: 4, alpha: ss(seg(t, PIC1 + .3, PIC1 + .6)) });
  plainText(g, 'POUR LE BAR SUIVANT', 790, 1493, { size: 31, font: 'Josefin', weight: 600, color: K.rose, track: 3, alpha: ss(seg(t, PIC2, PIC2 + .25)) });
  for (const s of [SHOT1, SHOT2]) { const f = flash(t, s, .4); if (f > 0) { D.glow(g, CX - 133, 700, 700, '#FFFFFF', .6 * f); g.fillStyle = `rgba(255,250,235,${.4 * f * f})`; g.fillRect(0, 0, W, H); } }
}
function legendAct(g, t) { const x = ss(seg(t, CUT_D - .2, CUT_D + .3)); if (x < 1) riddle(g, t); if (x > 0) { const [c, h] = layer('tour'); tour(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); } }

// ---------- 5 · category: long drink, beyond the 10 cl bar ----------
function category(g, t) {
  stage(g);
  const cy = 1010, r = 370, inA = ss(seg(t, SC[0] + .1, SC[0] + .7));
  g.save(); g.globalAlpha *= inA; g.translate(0, (1 - inA) * 40);
  const v = .775 * back(seg(t, V155 - .5, V155 + .35), 1.6);
  const lim = t > (V155 + .25) ? 1 : 0, lf = flash(t, (V155 + .25), .7);
  T.dial(g, CX, cy, r, v, { labels: ['0', '5', '10', '15', '20'], lit: flash(t, V155, .4) });
  const up = [[CX, cy - r * 1.18], [CX, cy - r * 1.42]];
  if (lim) D.glow(g, CX, cy - r * 1.3, 120, C.glowCol, .25 + .4 * lf);
  D.gline(g, up, { w: 5, color: lim ? mix(C.gold2, '#ffffff', lf * .5) : rgba(C.gold1, .5) });
  const la = ss(seg(t, 48.7, 49.0));
  if (la > 0) T.goldText(g, '10 cl', CX + 118, cy - r * 1.27, { size: 40, font: 'Josefin', weight: 600, alpha: la, shadow: false });
  plainText(g, 'CENTILITRES', CX, cy + 92, { size: 26, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: .8, shadow: false });
  g.restore();
  const dp = back(seg(t, V155 - .02, V155 + .4));
  if (dp > 0) {
    g.save(); g.globalAlpha *= clamp(dp); g.translate(CX, 1330); g.scale(dp, dp); g.translate(-CX, -1330);
    T.decoDigits(g, '155', CX - 50, 1330, 110);
    T.goldText(g, 'ml', CX + 140, 1330, { size: 54, font: 'Josefin', weight: 600, shadow: false });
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
  goldWord(g, 'À toute heure', CX, 1440, 96, ss(seg(t, HEURE - .5, HEURE - .1)));
  chapter(g, t, 'All day', 'TYPE', SC[1] + .3);
}

// ---------- 7 · the mug ----------
function glassware(g, t) {
  stage(g, { tint: COP_L, a: .06 });
  const baseY = 1290, Wd = 460, Hh = 540, lift = ss(seg(t, SC[2] + .1, SC[2] + .7)), fr = ss(seg(t, FROID - .2, FROID + .5)), cx = CX - 50;
  D.gline(g, [[CX - 380, baseY + 34], [CX + 380, baseY + 34]], { w: 3, alpha: lift }); D.gline(g, [[CX - 350, baseY + 47], [CX + 350, baseY + 47]], { w: 1.2, alpha: lift });
  if (fr > 0) D.glow(g, cx, baseY - Hh * .6, 620, '#BFE8FF', .28 * fr);
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  mug(g, cx, baseY, Wd, Hh, { t, frost: fr, inside: () => { if (t > CUIVRE) iceFill(g, cx, baseY, Wd, Hh, t, CUIVRE + .15); } }); g.restore();
  const m = seg(t, CUIVRE - .1, CUIVRE + .7); if (m > 0 && m < 1) D.sparkle(g, lerp(cx - 200, cx + 200, m), baseY - Hh * .7, 44 * Math.sin(m * Math.PI));
  if (fr > 0) for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .3, r = 390 + 40 * D.hash(i), x = cx + Math.cos(a) * r, y = baseY - 270 + Math.sin(a) * r * .8; if (y < baseY + 10) { g.save(); g.globalAlpha *= fr * (.55 + .45 * Math.sin(t * 5 + i)); for (let k = 0; k < 3; k++) { const b = k * Math.PI / 3; D.gline(g, [[x - Math.cos(b) * 17, y - Math.sin(b) * 17], [x + Math.cos(b) * 17, y + Math.sin(b) * 17]], { w: 2.4, color: '#DDF3FF' }); } g.restore(); } }
  goldWord(g, '30 – 40 cl', CX, 1450, 78, ss(seg(t, 57.9, 58.2)));
  plainText(g, 'EN CUIVRE', CX, 1510, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 10, alpha: ss(seg(t, CUIVRE - .5, CUIVRE - .2)) });
  chapter(g, t, 'La mule', 'VERRERIE', SC[2] + .3);
}

// ---------- 8 · technique: the direct, the app's six steps ----------
function technique(g, t) {
  stage(g);
  const cx = CX - 40, baseY = 1230, Wd = 400, Hh = 470, top = baseY - Hh, lift = ss(seg(t, SC[3] + .1, SC[3] + .8));
  D.gline(g, [[CX - 340, baseY + 30], [CX + 340, baseY + 30]], { w: 3, alpha: lift }); D.gline(g, [[CX - 310, baseY + 43], [CX + 310, baseY + 43]], { w: 1.2, alpha: lift });
  const lvl = fillAt(t, POUR2), ly = mugLevelY(baseY, Hh, lvl);
  // the metal thins once the camera has seen it, so the ice and the drink show, and closes again on the garnish
  const al = 1 - .78 * ss(seg(t, SC[3] + 1.0, SC[3] + 1.8)) * (1 - ss(seg(t, STEP[5], STEP[5] + .5)));
  // draining: the mug leans, a little melt water runs off
  const dr = Math.sin(Math.PI * clamp(seg(t, DRAIN[0], DRAIN[1]))), melt = ss(seg(t, STIR1[0], STIR1[1])) * (1 - ss(seg(t, DRAIN[0] + .15, DRAIN[1] - .2)));
  stream(g, t, POUR2, POUR_COL, cx - 40, 460, Math.min(ly, baseY - 30), 14);
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40); g.translate(cx - Wd * .4, baseY); g.rotate(-.42 * dr); g.translate(-(cx - Wd * .4), -baseY);
  [STIR1, STIR2].forEach(([a, b]) => { const sa = ss(seg(t, a - .1, a + .15)) * (1 - ss(seg(t, b - .1, b + .12))); if (sa <= .001) return; const o = 42 * Math.sin(TAU * 1.9 * t), dip = (1 - sa) * -180; barSpoon(g, cx + 120 + o * .3, 470 + dip, cx + 20 + o, baseY - 60 + dip, sa); });
  mug(g, cx, baseY, Wd, Hh, { al, level: Math.max(lvl, melt * .07), col: lvl > .01 ? drinkCol(t, POUR2) : '#CFE6F0', t, fizz: ss(seg(t, POUR2[2][0], POUR2[2][1])), inside: () => iceFill(g, cx, baseY, Wd, Hh, t, ICE1 - .05) });
  const gl = back(seg(t, SLICE - .05, SLICE + .3), 1.4); if (gl > .001) limeWheel(g, cx - Wd * .36, top - 6 - (1 - clamp(gl)) * 260, 78, { rot: .3, a: clamp(gl) }); g.restore();
  if (dr > .3 && t < DRAIN[1]) for (let i = 0; i < 7; i++) { const k = (t * 2.2 + i / 7) % 1; g.beginPath(); g.ellipse(cx - 390 - 14 * k, lerp(top + 140, baseY + 10, k * k), 5, 9, 0, 0, TAU); g.fillStyle = rgba('#CFE6F0', .8 * (dr - .3) * (1 - k)); g.fill(); }
  if (t > SLICE && t < SLICE + .35) D.sparkle(g, cx - 215, top - 70, 30 * Math.sin(seg(t, SLICE, SLICE + .35) * Math.PI));
  let cur = -1;
  STEP.forEach((s, i) => { const on = t >= s; if (on) cur = i; T.floorMedallion(g, String(i + 1), CX + (i - 2.5) * 162, 1400, 46, { alpha: lift * (on ? 1 : .32), lit: flash(t, s, .6) + (on ? .25 : 0) }); });
  if (cur >= 0) plainText(g, STEP_LBL[cur], CX, 1500, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, STEP[cur], STEP[cur] + .2)) });
  chapter(g, t, 'Le direct', 'TECHNIQUE', SC[3] + .3);
}

// ---------- 9 · balance: three roles ----------
function balance(g, t) {
  stage(g, { tint: COP_L, a: .06 });
  const cy = 930, R = 255, b = ss(seg(t, BLEND[0], BLEND[1])), rot = .9 * ss(seg(t, BLEND[0], 84.5));
  const inA = ss(seg(t, SC[4] + .1, SC[4] + .7));
  const COL = ['#7DB52E', '#D69A3A', '#DCE8EE'];
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 60, r0: R * 1.08, r1: R * 1.08 + 200 * eo(seg(t, SC[4] + .2, SC[4] + 1.2)), mode: 'lines', w: 1.3, alpha: .45 });
  D.gline(g, D.arcPts(CX, cy, R + 14, 0, TAU, 96), { w: 2.2 });
  for (let i = 0; i < 3; i++) {
    const span = TAU / 3, a0 = -Math.PI / 2 + i * span + rot;
    const p = eio(seg(t, WEDGE[i] - .05, WEDGE[i] + .35)); if (p <= 0) continue;
    const a1 = a0 + span * p, am = a0 + span / 2, rt = ROLE[i];
    const pop = 22 * Math.sin(Math.PI * seg(t, rt, rt + .7)) * (1 - b);
    const ox = Math.cos(am) * pop, oy = Math.sin(am) * pop;
    const pts = [[CX + ox, cy + oy], ...D.arcPts(CX + ox, cy + oy, R, a0, a1, 40), [CX + ox, cy + oy]];
    const c = mix(COL[i], MM, b);
    g.save(); g.globalAlpha *= .93;
    const gr = g.createRadialGradient(CX - R * .2, cy - R * .3, 0, CX, cy, R * 1.1);
    gr.addColorStop(0, mix(c, '#FFFFF0', .35)); gr.addColorStop(1, mix(c, '#000000', .45));
    g.fillStyle = gr; g.fill(D.toPath(pts, true)); g.restore();
    D.gline(g, pts, { w: 2.2, alpha: 1 - b * .75, closed: true });
    if (t >= rt && b < 1) D.glow(g, CX + Math.cos(am) * R * .6, cy + Math.sin(am) * R * .6, 160, C.glowCol, .25 * flash(t, rt, .8) * (1 - b));
    const ia = ss(seg(t, WEDGE[i] + .2, WEDGE[i] + .5)) * (1 - b);
    plainText(g, ING[i], CX + ox + Math.cos(am) * R * .58, cy + oy + Math.sin(am) * R * .58 + 11, { size: 24, font: 'Josefin', weight: 600, color: i >= 1 ? '#3A1426' : C.ivory, track: 3, alpha: ia, shadow: i < 1 });
    const ra = ss(seg(t, rt - .05, rt + .3)) * (1 - ss(seg(t, BLEND[1], BLEND[1] + .3)));
    const dx = Math.cos(am), rr = R + 30;
    goldWord(g, ROLE_LBL[i], CX + dx * rr, cy + Math.sin(am) * rr + (Math.sin(am) < 0 ? -10 : 50), 44, ra, 'Italiana', dx > .3 ? 'left' : dx < -.3 ? 'right' : 'center');
  }
  g.restore();
  const tp = back(seg(t, TAV - .45, TAV));
  if (tp > 0) T.floorMedallion(g, '13%', CX, cy, 130 * clamp(tp, 0, 1.2), { sub: 'ALCOOL', lit: flash(t, TAV, .9) + .3 });
  ['Frais', 'Acidulé', 'Épicé'].forEach((w, i) => goldWord(g, w, CX + (i - 1) * 290, 1440, 62, ss(seg(t, TASTE[i] - .05, TASTE[i] + .3))));
  [-150, 150].forEach((dx, i) => { const a = ss(seg(t, TASTE[i + 1] - .05, TASTE[i + 1] + .3)); if (a > 0) D.sparkle(g, CX + dx, 1422, 8, { glow: .3, alpha: a }); });
  chapter(g, t, 'Équilibre', 'TROIS RÔLES', SC[4] + .3);
}

// ---------- the film ----------
const ACT2 = [category, type, glassware, technique, balance];
export function renderFilm(g, t) {
  if (t < 3.05) ident(g, t, seg(t, .1, 2.9));
  else if (t < 3.75) { opening(g, t); const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, seg(t, 3.05, 3.75)); }
  else if (t < DOORS_A[1]) { opening(g, t); doorLeaves(g, seg(t, DOORS_A[0], DOORS_A[1] - .02)); }
  else if (t < CUT_C + .3) {
    stocksAct(g, t); doorLeaves(g, 1 - seg(t, DOORS_A[1], DOORS_A[1] + .45));
    const x = ss(seg(t, CUT_C - .2, CUT_C + .3));
    if (x > 0) { const [c, h] = layer('legend'); legendAct(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); }
  }
  else if (t < SC[0]) { legendAct(g, t); doorLeaves(g, seg(t, SC[0] - .35, SC[0] - .05)); }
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
  on('ml', '15 55 155 ml', 4.5, TITLE - .35, [110, 1030, 270, 1410]);
  on('title1', 'Moscow Mule', TITLE + .9, DOORS_A[0], [180, 210, 900, 370]);
  on('mosc', 'LA MULE DE MOSCOU', MOSCOU + .1, AMER + .3, [260, 392, 820, 436], true);
  on('amer', 'LA MULE D’AMÉRIQUE', AMER + .5, DOORS_A[0], [260, 392, 820, 436], true);
  on('la', 'LOS ANGELES', 15.5, CUT_B - .1, [90, 260, 990, 440], true);
  on('y1941', '1941', Y1941 + .1, CUT_B - .1, [430, 495, 650, 745], true);
  on('john', 'John Martin LA VODKA', JOHN + .7, BORN - .6, [60, 430, 500, 570]);
  on('jack', 'Jack Morgan LE PATRON DE PUB', JACK + .4, BORN - .6, [570, 430, 1030, 570]);
  on('stock', 'VODKA INVENDU', UNSOLD1 + .15, BORN - .5, [70, 1000, 490, 1330]);
  on('stock2', 'GINGER BEER INVENDU', UNSOLD2 + .15, BORN - .5, [590, 1000, 1010, 1330]);
  on('tim', 'La timbale D’OÙ VIENT-ELLE ?', CUT_C + 1.2, CUT_D - .2, [220, 220, 860, 380]);
  on('leg', 'LÉGENDE 1 LÉGENDE 2', LEG + .5, CUT_D - .2, [85, 550, 995, 730]);
  on('tour', 'Le tour des bars ON RACONTE…', CUT_D + 1.1, SC[0] - .35, [160, 220, 920, 380]);
  on('p1', 'POUR LE BARMAN', PIC1 + .5, SC[0] - .35, [130, 1465, 450, 1500]);
  on('p2', 'POUR LE BAR SUIVANT', PIC2 + .2, SC[0] - .35, [590, 1465, 990, 1500], true)   // the voice's own words;
  on('cat', 'Long drink CATÉGORIE', SC[0] + 1.4, SC[1] - .35, [250, 220, 830, 380]);
  on('ml155', '155 ml', V155 + .3, SC[1] - .35, [330, 1150, 760, 1350]);
  on('type', 'All day TYPE', SC[1] + 1.4, SC[2] - .35, [300, 220, 780, 380]);
  on('heure', 'À toute heure', HEURE - .1, SC[2] - .35, [270, 1350, 810, 1465], true);   // the voice's own words
  on('mule', 'La mule VERRERIE', SC[2] + 1.4, SC[3] - .35, [280, 220, 800, 380]);
  on('capa', '30 – 40 cl', 58.2, SC[3] - .35, [330, 1380, 750, 1465]);
  on('cu', 'EN CUIVRE', CUIVRE - .25, SC[3] - .35, [380, 1480, 700, 1520]);
  on('direct', 'Le direct TECHNIQUE', SC[3] + 1.4, SC[4] - .35, [280, 220, 800, 380]);
  STEP.forEach((s, i) => on('step' + i, STEP_LBL[i], s + .2, i < 5 ? STEP[i + 1] : SC[4] - .35, [200, 1470, 880, 1510], true));
  on('equil', 'Équilibre TROIS RÔLES', SC[4] + 1.4, CLOSE[0], [260, 220, 820, 380]);
  ROLE.forEach((s, i) => on('role' + i, ING[i] + ' ' + ROLE_LBL[i], s + .3, BLEND[1] + .2, [40, 560, 1040, 1380]));
  on('taste', 'Frais Acidulé Épicé', TASTE[2] + .3, CLOSE[0], [100, 1380, 980, 1460], true);
  on('tav', '13% ALCOOL', TAV - .2, CLOSE[0], [410, 800, 670, 1060]);
  on('word', 'Knowtail L’ATELIER DU BARMAN', CLOSE[1], DUR, [200, 1210, 880, 1520]);
  on('health', 'L’abus d’alcool est dangereux pour la santé, à consommer avec modération.', OUTRO[1], DUR, [200, 1615, 880, 1685], true);
  return o;
}

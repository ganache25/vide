// Knowtail Deco · "Le Negroni", long cut (1080×1920, 24 fps, 77 s).
// Act 1 (0–24.6 s): three thirds, Paris 1920, Italy 1947. Act 2 (25–71 s): category, type, glassware, technique, balance.
// Times are film seconds. The voice-over (ElevenLabs, voix3/vo-elevenlabs.mp3) is cut into 13 lines (voix3/*.wav)
// placed at voix3/starts.json; each beat below sits on a word of those lines (voix3/film_words.json, film time).
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import * as B from './engine/bulbs.js';
import { K, ground } from './knowtail.js';
import { coupe, rocks, lemonTwist } from './glass.js';
const { C, seg, ss, eo, eio, ei, back, lerp, clamp, mix, rgba, TAU } = D;

export const W = 1080, H = 1920, DUR0 = 77.0;   // DUR0: the cut without the Florence legend (see the end of the file)
const CX = W / 2;

// ---------- subtitles (film time): one card = one line of text ----------
const SUBS0 = [
  [3.65, 4.90, 'Un tiers de gin.'],
  [4.96, 6.54, 'Un tiers de vermouth rouge.'],
  [6.60, 7.88, 'Un tiers de bitter.'],
  [8.50, 10.67, 'Le Negroni tient en trois gestes…'],
  [10.73, 12.03, 'mais son histoire, elle,'],
  [12.09, 13.11, 'a pris des années.'],
  [13.29, 14.94, 'À la fin des années 1920,'],
  [15.00, 15.66, 'à Paris,'],
  [15.72, 17.00, 'plusieurs recettes circulent,'],
  [17.06, 17.98, 'chacune à sa façon.'],
  [18.41, 20.09, 'Il faudra attendre 1947'],
  [20.15, 21.83, 'pour que la recette et son nom'],
  [21.89, 23.33, 'soient publiés pour la première fois,'],
  [23.39, 24.30, 'en Italie.'],
  [25.54, 27.61, 'Sa catégorie : short drink.'],
  [27.67, 28.99, 'Trois fois trente millilitres,'],
  [29.05, 30.25, 'quatre-vingt-dix au total,'],
  [30.31, 31.66, 'sous la barre des dix centilitres.'],
  [32.20, 34.24, 'Son type : before dinner.'],
  [34.30, 36.14, 'Un apéritif, plus ou moins amer,'],
  [36.20, 37.55, 'à servir avant le repas.'],
  [38.50, 40.31, 'Sa verrerie : le Rocks.'],
  [40.37, 41.59, 'Un verre bas et large,'],
  [41.65, 42.45, 'pour les short drinks'],
  [42.51, 43.55, 'servis sur glace.'],
  [44.39, 46.28, 'Sa technique : le direct.'],
  [46.34, 47.32, 'On mire le verre,'],
  [47.38, 48.20, 'on le remplit de glace,'],
  [48.26, 49.16, 'et on le rafraîchit'],
  [49.22, 50.39, 'à la cuillère de bar.'],
  [50.51, 51.29, 'On égoutte,'],
  [51.35, 52.91, 'on complète de glace si besoin,'],
  [52.97, 53.91, 'on verse les ingrédients…'],
  [53.97, 55.19, 'et on mélange.'],
  [55.51, 57.30, 'Une demi-tranche d’orange pour finir.'],
  [58.21, 60.26, 'Son équilibre : trois parts égales.'],
  [60.32, 61.42, 'La force du gin,'],
  [61.48, 62.82, 'la rondeur du vermouth,'],
  [62.88, 64.09, 'l’amertume du bitter.'],
  [64.58, 65.93, 'Le résultat : un cocktail'],
  [65.99, 68.19, 'puissant, vineux et amer,'],
  [68.25, 69.85, 'à vingt-six pour cent d’alcool.'],
];

// ---------- act 1 beats ----------
const POUR = [[4.20, 4.90], [5.58, 6.40], [7.28, 7.80]];           // gin, vermouth, bitter
const POUR_COL = ['#BFD8D2', '#8E1B2E', '#B3122C'];
const DOORS_A = [11.20, 12.60];
const PARIS = [15.08, 15.16, 15.22, 15.28, 15.34];
const GLASSES3 = [16.17, 16.67, 17.27];
const MATCH = 18.45, LAND = 19.45;
// ---------- act 2 beats ----------
const SC = [25.0, 32.0, 38.0, 43.95, 57.7, 71.35];                    // category | type | glassware | technique | balance | ident
const CLOSE = [71.0, 71.5];                                       // leaves close back on the ident
const NEEDLE = [27.71, 28.09, 29.09], LIMIT = 30.93;                // 3 × 30 ml → 90 ml, under the 10 cl bar
const CLOCK = [32.60, 33.56], APERO = 34.54;
const BAS = 40.85, LARGE = 41.31, CAP = 40.95, ICE_G = 42.75;
// technique: one medallion per step of the app's method (counted light)
const STEP = [46.52, 48.80, 50.75, 53.13, 54.51, 56.43];
const STEP_LBL = ['MIRER · GLACER', 'RAFRAÎCHIR', 'ÉGOUTTER · COMPLÉTER', 'VERSER', 'MÉLANGER', 'GARNIR'];
const ICE_T = 47.96, TOPUP = 51.93;
const STIR = [[48.75, 50.30], [54.45, 55.50]];
const POUR2 = [[53.13, 53.45], [53.53, 53.87], [53.95, 54.29]];
const ORANGE2 = 56.21;
// balance
const WEDGE = [59.28, 59.50, 59.66], ROLE = [60.54, 61.62, 63.00];
const ROLE_LBL = ['FORCE', 'RONDEUR', 'AMERTUME'], ING = ['GIN', 'VERMOUTH', 'BITTER'];
const BLEND = [64.70, 65.80], TASTE = [66.03, 67.07, 67.61], TAV = 68.40;
const WORD = 72.30, TAG = 73.40, OUT = [75.6, 76.7];

function events0() {
  const ev = [];
  ev.push({ t: 0.0, type: 'jingle' }, { t: 1.15, type: 'ting' });
  ev.push({ t: 3.05, type: 'doors_open' });
  POUR.forEach(([a, b], i) => ev.push({ t: a, type: 'pour', dur: b - a, i }, { t: a + .02, type: 'bulb', i, note: ['F5', 'A5', 'C6'][i], v: .32 }));
  ev.push({ t: 4.0, type: 'ice' });
  ev.push({ t: 9.10, type: 'orange' }, { t: 7.8, type: 'title' });
  ev.push({ t: DOORS_A[0], type: 'doors_close' }, { t: DOORS_A[1] - .45, type: 'doors_open' });
  ev.push({ t: 13.67, type: 'badge' });
  PARIS.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['F5', 'G5', 'A5', 'C6', 'D6'][i], v: .5 }));
  GLASSES3.forEach((t, i) => ev.push({ t, type: 'glass_set', i }));
  ev.push({ t: MATCH, type: 'whoosh' }, { t: LAND, type: 'land' });
  ev.push({ t: 20.1, type: 'reveal' }, { t: 22.8, type: 'sheen' });
  // act 2
  ev.push({ t: 24.45, type: 'doors_close' }, { t: SC[0], type: 'doors_open' });
  for (const b of SC.slice(1, 5)) ev.push({ t: b - .35, type: 'doors_close' }, { t: b + .05, type: 'doors_open' }, { t: b - .4, type: 'fill', i: SC.indexOf(b) });
  ev.push({ t: 25.6, type: 'title' });
  NEEDLE.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['C5', 'F5', 'A5'][i], v: .4 }));
  ev.push({ t: LIMIT, type: 'limit' });
  ev.push({ t: CLOCK[0], type: 'clock', dur: CLOCK[1] - CLOCK[0] }, { t: CLOCK[1], type: 'chime' }, { t: APERO, type: 'sheen' });
  ev.push({ t: 38.15, type: 'glass_set', i: 1 }, { t: BAS, type: 'draw' }, { t: LARGE, type: 'draw' }, { t: CAP, type: 'sheen' }, { t: ICE_G, type: 'ice_drop' });
  STEP.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['C5', 'D5', 'F5', 'G5', 'A5', 'C6'][i], v: .42, step: true }));
  ev.push({ t: ICE_T, type: 'ice_drop' }, { t: TOPUP, type: 'ice' }, { t: STEP[2] + .1, type: 'drain' });
  STIR.forEach(([a, b]) => ev.push({ t: a, type: 'stir', dur: b - a }));
  POUR2.forEach(([a, b], i) => ev.push({ t: a, type: 'pour', dur: b - a, i }));
  ev.push({ t: ORANGE2 + .22, type: 'orange' });
  WEDGE.forEach((t, i) => ev.push({ t, type: 'wedge', i }));
  ROLE.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['A5', 'C6', 'E6'][i], v: .38 }));
  ev.push({ t: BLEND[0], type: 'blend' }, { t: TAV, type: 'tav' });
  ev.push({ t: CLOSE[0], type: 'doors_close' }, { t: 71.5, type: 'jingle_end' }, { t: OUT[0], type: 'lights_out' });
  return ev.sort((a, b) => a.t - b.t);
}

// ---------- shared pieces ----------
function bg(g) { const gr = ground(); D.ground(g, W, H, { top: gr.top, bot: gr.bot, vig: .5 }); }
function plainText(g, txt, x, y, { size, font, weight = '', color, track = 0, alpha = 1, shadow = true }) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.font = `${weight} ${size}px ${font}`.trim(); if ('letterSpacing' in g) g.letterSpacing = `${track}px`;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (shadow) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(txt, x + track / 2 + size * .02, y + size * .04); }
  g.fillStyle = color; g.fillText(txt, x + track / 2, y); g.restore();
}
function zoom(g, cx, cy, s) { g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy); }
const off = {};
function layer(key) {
  if (!off[key]) { const c = document.createElement('canvas'); c.width = W; c.height = H; off[key] = c; }
  const c = off[key], h = c.getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, W, H); return [c, h];
}

// ---------- 1 · the Knowtail ident ----------
// k: 0..1 build (draw-on); the same layout every time (STYLE.md §4)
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

// two leaves split along the centre axis: `k` 0 = shut, 1 = fully open; the leaves carry `src`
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

// lacquer door leaves with a fan at the seam: `k` 0 = open (off frame), 1 = shut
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
  const seam = W / 2 - (1 - eio(k)) * W / 2;
  if (k > .96) {
    D.fan(g, W / 2, H / 2, 140, { a0: 0, a1: TAU, ribs: 16, fill: C.burgD, ring: .25 });
    D.gline(g, [[W / 2, 0], [W / 2, H]], { w: 2.6, glow: .5 });
  }
}

// ---------- 2 · three thirds ----------
function thirds(g, t) {
  bg(g);
  g.save();
  zoom(g, CX, 1150, lerp(1.0, 1.07, ss(seg(t, 3.3, 11.3))));
  D.sunburst(g, CX, 1180, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(C.gold1, .06) });
  D.chevrons(g, 0, W, 1462, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .35) });
  D.archFrame(g, CX, 1440, 820, 1160, { rings: 3, gap: 14, steps: 3, crown: 'round', fill: rgba(C.ink, .7) });
  D.gline(g, [[CX - 330, 1350], [CX + 330, 1350]], { w: 3 }); D.gline(g, [[CX - 300, 1362], [CX + 300, 1362]], { w: 1.2 });
  // level and colour by pours
  let lvl = 0, col = POUR_COL[0];
  POUR.forEach(([a, b], i) => {
    const p = ss(seg(t, a, b)); lvl += p / 3;
    if (p > 0) col = i === 0 ? POUR_COL[0] : mix(i === 1 ? POUR_COL[0] : POUR_COL[1], POUR_COL[i], p);
  });
  lvl = lvl * .72 + ss(seg(t, 9.1, 9.45)) * .02;
  const od = t < 8.95 ? null : (t < 9.17 ? -700 * (1 - ei(seg(t, 8.95, 9.17))) : -16 * Math.sin(seg(t, 9.17, 9.55) * Math.PI) * (1 - seg(t, 9.17, 9.55)));
  // the pour: a stream from above in the liquid's colour
  POUR.forEach(([a, b], i) => {
    if (t < a - .05 || t > b + .1) return;
    const top = 640, bot = 1330 - 400 * .16 - (1330 - 400 * .16 - 930) * lvl;
    const w = 14 * ss(seg(t, a - .05, a + .08)) * (1 - ss(seg(t, b - .06, b + .1)));
    const y0 = top + (bot - top) * ss(seg(t, b - .05, b + .1));
    g.save(); const gr = g.createLinearGradient(0, y0, 0, bot);
    const c = POUR_COL[i] === POUR_COL[0] ? '#EDE8DA' : POUR_COL[i];
    gr.addColorStop(0, rgba(c, .0)); gr.addColorStop(.25, rgba(c, .95)); gr.addColorStop(1, rgba(c, .95));
    g.fillStyle = gr; g.fillRect(CX - 40 - w / 2, y0, w, bot - y0); g.restore();
    D.glow(g, CX - 40, bot, 80, c, .25);
  });
  const lift = ss(seg(t, 3.4, 4.0));
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  rocks(g, CX, 1330, 430, 400, { color: col, core: col === POUR_COL[0] ? '#FFFFFF' : '#FF6A4D', level: lvl, orange: od !== null, orangeDY: od ?? 0, liqA: col === POUR_COL[0] ? .3 : lerp(.45, .93, ss(seg(t, POUR[1][0], POUR[1][0] + .4))) });
  g.restore();
  // the graduation: three bulbs that light one per pour (counted light)
  ['30', '60', '90'].forEach((ml, i) => {
    const y = 1210 - i * 92, on = t >= POUR[i][0] ? (t < POUR[i][0] + .18 ? 1.6 - (t - POUR[i][0]) / .18 * .6 : 1) : 0;
    const x = CX + 300;
    D.gline(g, [[x - 28, y], [x - 10, y]], { w: 1.6, alpha: lift });
    g.save(); g.globalAlpha *= lift;
    if (on > 0) D.glow(g, x + 10, y, 46, C.bulb, .45 * Math.min(1, on));
    g.beginPath(); g.arc(x + 10, y, 11, 0, TAU); g.fillStyle = on > 0 ? mix(C.bulb, '#ffffff', clamp(on - 1, 0, .6)) : '#2a1a12'; g.fill();
    g.strokeStyle = C.gold2; g.lineWidth = 2; g.stroke(); g.restore();
    T.goldText(g, ml, x + 64, y + 13, { size: 36, font: 'Italiana', alpha: lift * (on > 0 ? 1 : .45), shadow: false });
  });
  T.goldText(g, 'ml', CX + 364, 1270, { size: 26, font: 'Josefin', weight: 600, alpha: lift * .7, shadow: false });
  if (od !== null && t > 9.15 && t < 9.5) D.sparkle(g, CX - 90, 965, 30 * Math.sin(seg(t, 9.15, 9.5) * Math.PI));
  g.restore();
  hookTitle(g, t);
}

// ---------- 3 · Paris, the 1920s ----------
function skyline(g, base, a) {
  // generic stepped towers and mansard roofs, airbrushed, no real building
  const rows = [
    { y: base, k: .55, col: '#2A0E1C', seed: 3 },
    { y: base + 40, k: .8, col: '#3A1426', seed: 9 },
  ];
  for (const r of rows) {
    let x = -20, i = 0;
    while (x < W + 20) {
      const w = 130 + 110 * D.hash(i * 7.3 + r.seed), h = (180 + 360 * D.hash(i * 3.1 + r.seed)) * r.k;
      const steps = 1 + Math.floor(D.hash(i * 5.7 + r.seed) * 3);
      const pts = [[x, r.y]];
      for (let s = 0; s < steps; s++) { const yy = r.y - h * (1 - s * .18), inset = w * .12 * s; pts.push([x + inset, yy], [x + inset + w * .12, yy]); }
      for (let s = steps - 1; s >= 0; s--) { const yy = r.y - h * (1 - s * .18), inset = w * .12 * s; pts.push([x + w - inset - w * .12, yy], [x + w - inset, yy]); }
      pts.push([x + w, r.y]);
      D.airbrush(g, pts, { base: r.col, dir: -2.3, rim: 1.4, alpha: a });
      D.gline(g, pts, { w: 1, alpha: .5 * a });
      // lit windows
      for (let k = 0; k < 6; k++) {
        if (D.hash(i * 11 + k + r.seed) < .55) continue;
        const wx = x + w * (.25 + .5 * D.hash(i * 13 + k)), wy = r.y - h * (.15 + .6 * D.hash(i * 17 + k));
        g.save(); g.globalAlpha *= a * .85; g.fillStyle = C.bulb; g.fillRect(wx, wy, 6, 10); g.restore();
      }
      x += w + 6; i++;
    }
  }
}
let PSIGN = null;
function paris(g, t) {
  bg(g);
  const tilt = ss(seg(t, 15.62, 16.32)) * 260;     // the camera tilts down from the sign to the bar
  g.save(); g.translate(0, -tilt);
  D.sunburst(g, CX, 1080, { rays: 60, r0: 0, r1: 1700, mode: 'wedges', colorA: rgba(C.emerald, .10) });
  // night sky toward deep emerald near the horizon (STYLE.md §2)
  const sky = g.createLinearGradient(0, 600, 0, 1180); sky.addColorStop(0, rgba(C.emeraldD, 0)); sky.addColorStop(1, rgba(C.emeraldD, .55)); g.fillStyle = sky; g.fillRect(0, 600, W, 600);
  skyline(g, 1180, ss(seg(t, 11.92, 12.92)));
  // the sign PARIS, letter by letter
  PSIGN = PSIGN || B.buildSign('PARIS', { size: 230, spacing: 19 });
  const s = 820 / PSIGN.w;
  B.drawSign(g, PSIGN, CX - PSIGN.w * s / 2, 210, s, { lit: B.litSequence(t, PARIS, { chaseFrom: 16.12, chaseSpeed: 12 }) });
  // the year badge of the decade
  const bp = seg(t, 13.57, 14.32);
  if (bp > 0) T.yearBadge(g, '1920', CX, 640, 92, { p: bp });
  // the bar, three recipes, each its own way
  D.gline(g, [[60, 1490], [W - 60, 1490]], { w: 3 }); D.gline(g, [[90, 1504], [W - 90, 1504]], { w: 1.2 });
  D.fishScale(g, 60, 1510, W - 120, 220, 26, { stroke: rgba(C.gold1, .25), fillA: C.panelB, fillB: C.panelA });
  const glasses = [
    (x, k) => coupe(g, x, 1300, 105, { color: '#C23A2E', level: .8 * k, zest: k > .9, bubbles: 0 }),
    (x, k) => rocks(g, x, 1480, 220, 205, { color: '#9C1830', level: .7 * k, orange: false, ice: true }),
    (x, k) => coupe(g, x, 1300, 105, { color: '#D2562E', level: .8 * k, zest: false, bubbles: 0 }),
  ];
  [CX - 300, CX, CX + 300].forEach((x, i) => {
    const a = GLASSES3[i], k = back(seg(t, a, a + .35), 1.2);
    if (k <= 0) return;
    g.save(); g.globalAlpha *= clamp(k); g.translate(0, (1 - clamp(k)) * -120);
    if (k > .2) D.glow(g, x, 1380, 160, C.glowCol, .12);
    glasses[i](x, clamp(seg(t, a + .15, a + .6)));
    g.restore();
    if (t > a && t < a + .3) D.sparkle(g, x + 70, 1270, 22 * Math.sin(seg(t, a, a + .3) * Math.PI));
  });
  g.restore();
  // match cut: the badge grows into the dial
  const m = seg(t, MATCH - .4, MATCH);
  if (m > 0) { g.save(); g.globalAlpha = ss(m); g.fillStyle = C.ink; g.fillRect(0, 0, W, H); g.restore(); }
}

// ---------- 4 · 1920 → 1947, then the Negroni ----------
function years(g, t) {
  bg(g);
  const k = seg(t, MATCH, LAND), yr = Math.round(lerp(1920, 1947, eio(k)));
  const pull = ss(seg(t, 19.95, 20.8));            // pull back from the dial to the bar
  const dialA = 1 - ss(seg(pull, 0, .45)), sceneA = ss(seg(pull, .4, 1));
  if (dialA > 0) {
    g.save(); g.globalAlpha *= dialA; zoom(g, CX, 900, lerp(1.25, 1.0, eo(seg(t, MATCH, MATCH + .8))) * lerp(1, .5, pull));
    D.sunburst(g, CX, 900, { rays: 56, r0: 380, r1: 1300, mode: 'lines', w: 1.4, alpha: .5 });
    T.clockFace(g, CX, 900, 330, { h: lerp(0, 9, eio(k)), m: lerp(0, 27 * 60, eio(k)) % 60, roman: true, lit: t > LAND ? 1 - seg(t, LAND, LAND + .6) : 0 });
    const hit = t > LAND ? 1 - seg(t, LAND, LAND + .35) : 0;
    if (hit > 0) D.glow(g, CX, 1420, 360, C.glowCol, .35 * hit);
    T.decoDigits(g, String(yr), CX, 1440, 150 * (1 + .06 * hit));
    g.restore();
  }
  if (sceneA > 0) {
    g.save(); g.globalAlpha *= sceneA;
    D.sunburst(g, CX, 1180, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(C.gold1, .06) });
    D.chevrons(g, 0, W, 1462, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .35) });
    D.archFrame(g, CX, 1440, 820, 1160, { rings: 3, gap: 14, steps: 3, crown: 'round', fill: rgba(C.ink, .7), part: ss(seg(t, 20.0, 21.1)) });
    D.gline(g, [[CX - 330, 1350], [CX + 330, 1350]], { w: 3 }); D.gline(g, [[CX - 300, 1362], [CX + 300, 1362]], { w: 1.2 });
    T.yearBadge(g, '1947', CX, 560, 84, { p: seg(t, 20.3, 21.1) });
    rocks(g, CX, 1330, 430, 400, { color: '#B3122C', core: '#FF6A4D', level: .74 });
    D.sparkle(g, CX + 205, 935, 26 * ss(seg(t, 20.9, 21.3)));
    g.restore();
    T.titleBar(g, 'Negroni', CX, 300, { p: seg(t, 20.1, 21.5), size: 112, track: 2, sub: 'ITALIE · 1947', subSize: 28, sheen: lerp(-.2, 1.2, seg(t, 22.7, 23.4)), wings: false, pad: 70 });
  }
}

// =====================================================================================
// ACT 2 · the card of the cocktail, one chapter per door
// =====================================================================================
function stage(g, { tint = C.gold1, a = .06 } = {}) {
  bg(g);
  D.sunburst(g, CX, 980, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(tint, a) });
  D.chevrons(g, 0, W, 1530, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .22) });
}
function chapter(g, t, text, sub, t0) {
  T.titleBar(g, text, CX, 300, { p: seg(t, t0, t0 + 1.3), size: 100, track: 2, sub, subSize: 28, sheen: .45, wings: false, pad: 64 });
}
function goldWord(g, txt, x, y, size, a, font = 'Italiana', align = 'center') { if (a > 0) T.goldText(g, txt, x, y, { size, font, alpha: a, track: 2, align }); }
const flash = (t, a, d = .5) => (t >= a && t < a + d ? 1 - (t - a) / d : 0);

// a gold bar spoon: twisted stem, flat disc at the foot, small fan at the top
function barSpoon(g, x0, y0, x1, y1, a = 1) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a;
  const n = 40, pts = [], tw = [];
  for (let i = 0; i <= n; i++) { const f = i / n; pts.push([lerp(x0, x1, f), lerp(y0, y1, f)]); }
  D.gline(g, pts, { w: 7, sheen: .5 });
  for (let i = 1; i < n; i += 2) { const [x, y] = pts[i]; tw.push([[x - 5, y - 3], [x + 5, y + 3]]); }
  for (const s of tw) D.gline(g, s, { w: 1.4, alpha: .8 });
  g.beginPath(); g.ellipse(x1, y1 + 8, 22, 9, Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, 0, TAU); g.fillStyle = D.goldFlat(g, x1, y1 + 8, 22); g.fill();
  D.fan(g, x0, y0, 20, { a0: Math.PI, a1: TAU, ribs: 5, fill: C.gold1, ring: .3 });
  g.restore();
}

// a pour from above into a glass (stream in the liquid's colour)
function stream(g, t, pours, x, top, bot) {
  pours.forEach(([a, b], i) => {
    if (t < a - .05 || t > b + .1) return;
    const w = 13 * ss(seg(t, a - .05, a + .06)) * (1 - ss(seg(t, b - .05, b + .08)));
    const y0 = top + (bot - top) * ss(seg(t, b - .04, b + .08));
    const c = i === 0 ? '#EDE8DA' : POUR_COL[i];
    g.save(); const gr = g.createLinearGradient(0, y0, 0, bot);
    gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(.25, rgba(c, .95)); gr.addColorStop(1, rgba(c, .95));
    g.fillStyle = gr; g.fillRect(x - w / 2, y0, w, bot - y0); g.restore();
    D.glow(g, x, bot, 80, c, .25);
  });
}
function pourState(t, pours, full = .72) {
  let lvl = 0, col = POUR_COL[0];
  pours.forEach(([a, b], i) => {
    const p = ss(seg(t, a, b)); lvl += p / 3;
    if (p > 0) col = i === 0 ? POUR_COL[0] : mix(i === 1 ? POUR_COL[0] : POUR_COL[1], POUR_COL[i], p);
  });
  const liqA = col === POUR_COL[0] ? .3 : lerp(.45, .93, ss(seg(t, pours[1][0], pours[1][0] + .4)));
  return { lvl: lvl * full, col, liqA, core: col === POUR_COL[0] ? '#FFFFFF' : '#FF6A4D' };
}

// ---------- 5 · category: short drink, under the 10 cl bar ----------
function category(g, t) {
  stage(g);
  const cy = 1010, r = 370, inA = ss(seg(t, 25.1, 25.8));
  g.save(); g.globalAlpha *= inA; g.translate(0, (1 - inA) * 40);
  let v = 0; NEEDLE.forEach((n, i) => { v = lerp(v, (i + 1) * 3 / 20, back(seg(t, n - .04, n + .3), 2.2)); });
  const lim = t > LIMIT ? 1 : 0, lf = flash(t, LIMIT, .7);
  T.dial(g, CX, cy, r, v, { labels: ['0', '5', '10', '15', '20'], lit: Math.max(...NEEDLE.map(n => flash(t, n, .35))) });
  // the 10 cl bar: straight up, lights rose when the voice says it
  const up = [[CX, cy - r * 1.18], [CX, cy - r * 1.42]];
  if (lim) D.glow(g, CX, cy - r * 1.3, 120, '#ff6a6a', .25 + .4 * lf);
  D.gline(g, up, { w: 5, color: lim ? mix('#E8566B', '#ffffff', lf * .5) : rgba(C.gold1, .5) });
  const la = ss(seg(t, 29.4, 29.8));
  if (la > 0) T.goldText(g, '10 cl', CX + 118, cy - r * 1.27, { size: 40, font: 'Josefin', weight: 600, alpha: la, shadow: false });
  // three bulbs outside the arc at 3, 6 and 9 cl (counted light)
  NEEDLE.forEach((n, i) => {
    const a = Math.PI + Math.PI * (.04 + .92 * (i + 1) * 3 / 20), x = CX + Math.cos(a) * r * 1.27, y = cy + Math.sin(a) * r * 1.27;
    const on = t >= n, f = flash(t, n, .3);
    if (on) D.glow(g, x, y, 50, C.bulb, .5);
    g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fillStyle = on ? mix(C.bulb, '#ffffff', f * .6) : '#2a1a12'; g.fill();
    g.strokeStyle = C.gold2; g.lineWidth = 2; g.stroke();
  });
  plainText(g, 'CENTILITRES', CX, cy + 92, { size: 26, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: .8, shadow: false });
  g.restore();
  const dp = back(seg(t, NEEDLE[2] - .02, NEEDLE[2] + .4));
  if (dp > 0) {
    g.save(); g.globalAlpha *= clamp(dp); g.translate(CX, 1330); g.scale(dp, dp); g.translate(-CX, -1330);
    T.decoDigits(g, '90', CX - 50, 1330, 110);
    T.goldText(g, 'ml', CX + 95, 1330, { size: 54, font: 'Josefin', weight: 600, shadow: false });
    g.restore();
  }
  chapter(g, t, 'Short drink', 'CATÉGORIE', 25.7);
}

// ---------- 6 · type: before dinner ----------
function type(g, t) {
  stage(g, { tint: C.emerald, a: .1 });
  const cy = 950, r = 285, inA = ss(seg(t, 32.1, 32.7));
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 48, r0: r * 1.25, r1: r * 1.25 + 260 * eo(seg(t, 32.1, 33.1)), mode: 'lines', w: 1.4, alpha: .5 });
  const k = eio(seg(t, CLOCK[0], CLOCK[1]));
  T.clockFace(g, CX, cy, r, { h: lerp(0, 7, k), m: lerp(0, 420, k) % 60, roman: true, lit: flash(t, CLOCK[1], .8) });
  g.restore();
  goldWord(g, 'Apéritif', CX, 1420, 96, ss(seg(t, APERO - .05, APERO + .35)));
  plainText(g, 'AVANT LE REPAS', CX, 1488, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 10, alpha: ss(seg(t, APERO + .3, APERO + .7)) });
  chapter(g, t, 'Before dinner', 'TYPE', 32.4);
}

// ---------- 7 · glassware: the Rocks ----------
function bracket(g, a, b, p, tick = 16, vertical = true) {
  if (p <= 0) return;
  const pts = [a, [lerp(a[0], b[0], p), lerp(a[1], b[1], p)]];
  D.gline(g, pts, { w: 2.2, glow: .3 });
  const tk = ([x, y]) => vertical ? [[x - tick, y], [x + tick, y]] : [[x, y - tick], [x, y + tick]];
  D.gline(g, tk(a), { w: 2.2 }); if (p >= 1) D.gline(g, tk(b), { w: 2.2 });
}
function glassware(g, t) {
  stage(g);
  const baseY = 1300, GW = 480, GH = 440, top = baseY - GH, lift = ss(seg(t, 38.1, 38.7));
  D.gline(g, [[CX - 360, baseY + 30], [CX + 360, baseY + 30]], { w: 3, alpha: lift }); D.gline(g, [[CX - 330, baseY + 42], [CX + 330, baseY + 42]], { w: 1.2, alpha: lift });
  const iceOn = t >= ICE_G, iceDY = iceOn ? -640 * (1 - ei(seg(t, ICE_G, ICE_G + .28))) - 18 * Math.sin(Math.PI * seg(t, ICE_G + .28, ICE_G + .5)) : 0;
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  rocks(g, CX, baseY, GW, GH, { color: '#BFD8D2', level: 0, ice: iceOn, iceDY, orange: false });
  g.restore();
  if (iceOn && t < ICE_G + .6) D.sparkle(g, CX + 150, top + 40, 26 * Math.sin(seg(t, ICE_G + .25, ICE_G + .6) * Math.PI));
  // engraved dimensions: low, then wide
  const hb = eo(seg(t, BAS - .1, BAS + .4)), wb = eo(seg(t, LARGE - .1, LARGE + .4));
  bracket(g, [CX - 300, baseY], [CX - 300, top], hb);
  plainText(g, 'BAS', CX - 372, (baseY + top) / 2 + 12, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: ss(seg(t, BAS, BAS + .3)) });
  bracket(g, [CX - GW / 2, top - 60], [CX + GW / 2, top - 60], wb, 16, false);
  plainText(g, 'LARGE', CX, top - 88, { size: 34, font: 'Josefin', weight: 600, color: K.rose, track: 6, alpha: ss(seg(t, LARGE, LARGE + .3)) });
  goldWord(g, '25 – 35 cl', CX, 1450, 84, ss(seg(t, CAP - .05, CAP + .4)));
  chapter(g, t, 'Rocks', 'VERRERIE', 38.4);
}

// ---------- 8 · technique: the direct, six steps ----------
function technique(g, t) {
  stage(g);
  const baseY = 1200, GW = 430, GH = 400, top = baseY - GH, lift = ss(seg(t, 44.1, 44.8));
  D.gline(g, [[CX - 330, baseY + 26], [CX + 330, baseY + 26]], { w: 3, alpha: lift }); D.gline(g, [[CX - 300, baseY + 38], [CX + 300, baseY + 38]], { w: 1.2, alpha: lift });
  // liquid: melt water while chilling, drained, then the three pours
  const water = .1 * ss(seg(t, 49.0, 50.4)) * (1 - ss(seg(t, STEP[2], STEP[2] + .5)));
  const ps = pourState(t, POUR2);
  const lvl = Math.max(water, ps.lvl + ss(seg(t, ORANGE2 + .2, ORANGE2 + .5)) * .02);
  const col = ps.lvl > 0 ? ps.col : '#BFD8D2', liqA = ps.lvl > 0 ? ps.liqA : .3;
  const iceOn = t >= ICE_T - .05;
  const iceDY = iceOn ? -650 * (1 - ei(seg(t, ICE_T - .05, ICE_T + .22))) - 36 * Math.sin(Math.PI * seg(t, TOPUP, TOPUP + .3)) : 0;
  const od = t < ORANGE2 ? null : (t < ORANGE2 + .22 ? -700 * (1 - ei(seg(t, ORANGE2, ORANGE2 + .22))) : -16 * Math.sin(seg(t, ORANGE2 + .22, ORANGE2 + .6) * Math.PI));
  const tilt = -.13 * Math.sin(Math.PI * seg(t, STEP[2] - .05, STEP[2] + .8));
  // the spoon goes in before the glass, so the crystal and the liquid sit over it
  STIR.forEach(([a, b]) => {
    const sa = ss(seg(t, a - .1, a + .15)) * (1 - ss(seg(t, b - .15, b + .1)));
    if (sa <= 0) return;
    const o = 30 * Math.sin(TAU * 2.1 * t), dip = (1 - sa) * -180;
    barSpoon(g, CX + 95 + o * .3, 560 + dip, CX + 25 + o, baseY - 70 + dip, sa);
  });
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  g.translate(CX, baseY); g.rotate(tilt); g.translate(-CX, -baseY);
  rocks(g, CX, baseY, GW, GH, { color: col, core: ps.lvl > 0 ? ps.core : '#FFFFFF', level: lvl, ice: iceOn, iceDY, orange: od !== null, orangeDY: od ?? 0, liqA });
  g.restore();
  stream(g, t, POUR2, CX - 40, 620, baseY - GH * .16 - (baseY - GH * .16 - top) * lvl);
  // step 1, "on mire le verre": a light passes across the crystal
  const m = seg(t, STEP[0] - .05, STEP[0] + .7);
  if (m > 0 && m < 1) { D.glow(g, lerp(CX - 230, CX + 230, ss(m)), baseY - GH * .5, 140, '#fff6e0', .3 * Math.sin(m * Math.PI)); D.sparkle(g, lerp(CX - 200, CX + 200, ss(m)), top + 10, 24 * Math.sin(m * Math.PI)); }
  if (t > TOPUP && t < TOPUP + .35) D.sparkle(g, CX - 120, top + 60, 22 * Math.sin(seg(t, TOPUP, TOPUP + .35) * Math.PI));
  if (od !== null && t > ORANGE2 + .2 && t < ORANGE2 + .55) D.sparkle(g, CX - 90, top + 120, 30 * Math.sin(seg(t, ORANGE2 + .2, ORANGE2 + .55) * Math.PI));
  // six medallions, one per step
  let cur = -1;
  STEP.forEach((s, i) => {
    const on = t >= s; if (on) cur = i;
    const x = CX + (i - 2.5) * 162, ma = lift * (on ? 1 : .32);
    T.floorMedallion(g, String(i + 1), x, 1400, 46, { alpha: ma, lit: flash(t, s, .6) + (on ? .25 : 0) });
  });
  if (cur >= 0) plainText(g, STEP_LBL[cur], CX, 1500, { size: 32, font: 'Josefin', weight: 600, color: K.rose, track: 8, alpha: ss(seg(t, STEP[cur], STEP[cur] + .25)) });
  chapter(g, t, 'Le direct', 'TECHNIQUE', 44.2);
}

// ---------- 9 · balance: three equal parts ----------
function balance(g, t) {
  stage(g);
  const cy = 930, R = 255, b = ss(seg(t, BLEND[0], BLEND[1])), rot = .9 * ss(seg(t, BLEND[0], 69.8));
  const inA = ss(seg(t, 57.8, 58.4));
  g.save(); g.globalAlpha *= inA;
  D.sunburst(g, CX, cy, { rays: 60, r0: R * 1.08, r1: R * 1.08 + 200 * eo(seg(t, 57.9, 58.9)), mode: 'lines', w: 1.3, alpha: .45 });
  D.gline(g, D.arcPts(CX, cy, R + 14, 0, TAU, 96), { w: 2.2 });
  for (let i = 0; i < 3; i++) {
    const p = eio(seg(t, WEDGE[i] - .05, WEDGE[i] + .35)); if (p <= 0) continue;
    const a0 = -Math.PI / 2 + i * TAU / 3 + rot, a1 = a0 + TAU / 3 * p, am = (a0 + a0 + TAU / 3) / 2;
    const pop = 22 * Math.sin(Math.PI * seg(t, ROLE[i], ROLE[i] + .7)) * (1 - b);
    const ox = Math.cos(am) * pop, oy = Math.sin(am) * pop;
    const pts = [[CX + ox, cy + oy], ...D.arcPts(CX + ox, cy + oy, R, a0, a1, 40), [CX + ox, cy + oy]];
    const c = mix(i === 0 ? '#9CCFBF' : POUR_COL[i], '#B3122C', b), al = i === 0 ? lerp(.55, .93, b) : .93;
    g.save(); g.globalAlpha *= al;
    const gr = g.createRadialGradient(CX - R * .2, cy - R * .3, 0, CX, cy, R * 1.1);
    gr.addColorStop(0, mix(c, i === 0 ? '#E8FFF6' : '#FF6A4D', .35)); gr.addColorStop(1, mix(c, '#000000', .45));
    g.fillStyle = gr; g.fill(D.toPath(pts, true)); g.restore();
    D.gline(g, pts, { w: 2.2, alpha: 1 - b * .75, closed: true });
    if (t >= ROLE[i] && b < 1) D.glow(g, CX + Math.cos(am) * R * .6, cy + Math.sin(am) * R * .6, 160, C.glowCol, .25 * flash(t, ROLE[i], .8) * (1 - b));
    const ia = ss(seg(t, WEDGE[i] + .2, WEDGE[i] + .5)) * (1 - b);
    plainText(g, ING[i], CX + ox + Math.cos(am) * R * .58, cy + oy + Math.sin(am) * R * .58 + 12, { size: 32, font: 'Josefin', weight: 600, color: C.ivory, track: 4, alpha: ia });
    const ra = ss(seg(t, ROLE[i] - .05, ROLE[i] + .3)) * (1 - ss(seg(t, BLEND[1], BLEND[1] + .3)));
    const dx = Math.cos(am), side = Math.abs(dx) > .3, rr = side ? R + 40 : R + 105;
    goldWord(g, ROLE_LBL[i], CX + dx * rr, cy + Math.sin(am) * rr + 18 - (side ? 50 : 0), 46, ra, 'Italiana', dx > .3 ? 'left' : dx < -.3 ? 'right' : 'center');
  }
  g.restore();
  // the result: 26 % in the centre, three words below
  const tp = back(seg(t, TAV - .05, TAV + .4));
  if (tp > 0) T.floorMedallion(g, '26%', CX, cy, 130 * clamp(tp, 0, 1.2), { sub: 'ALCOOL', lit: flash(t, TAV, .9) + .3 });
  ['Puissant', 'Vineux', 'Amer'].forEach((w, i) => goldWord(g, w, CX + (i - 1) * 300, 1440, 62, ss(seg(t, TASTE[i] - .05, TASTE[i] + .3))));
  [-150, 150].forEach((dx, i) => { const a = ss(seg(t, TASTE[i + 1] - .05, TASTE[i + 1] + .3)); if (a > 0) D.sparkle(g, CX + dx, 1422, 8, { glow: .3, alpha: a }); });
  chapter(g, t, 'Équilibre', 'TROIS PARTS ÉGALES', 58.2);
}

// ---------- the film ----------
const ACT2 = [category, type, glassware, technique, balance];
// the hook: the cocktail's name is on screen from the very first frame, and stays through the three thirds
function hookTitle(g, t) {
  T.titleBar(g, 'Negroni', CX, 300, { p: 1, size: 112, track: 2, sheen: t < 3 ? lerp(-.2, 1.2, seg(t, .3, 1.5)) : .45, wings: false, pad: 70 });
}
function renderMain(g, t) {
  if (t < 3.05) { ident(g, t, seg(t, .1, 2.9)); hookTitle(g, t); }
  else if (t < 3.75) {
    thirds(g, t);
    const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, seg(t, 3.05, 3.75)); hookTitle(g, t);
  }
  else if (t < DOORS_A[0] + .25) { thirds(g, t); doorLeaves(g, seg(t, DOORS_A[0], DOORS_A[0] + .3)); }
  else if (t < MATCH) { paris(g, t); doorLeaves(g, 1 - seg(t, DOORS_A[1] - .45, DOORS_A[1])); }
  else if (t < 24.75) { years(g, t); doorLeaves(g, seg(t, 24.45, 24.75)); }
  else if (t < CLOSE[0]) {
    let i = 0; while (i < 4 && t >= SC[i + 1]) i++;
    ACT2[i](g, t);
    const open = 1 - seg(t, i === 0 ? 25.05 : SC[i] + .05, i === 0 ? 25.5 : SC[i] + .5);
    const shut = i < 4 ? seg(t, SC[i + 1] - .35, SC[i + 1] - .05) : 0;
    doorLeaves(g, Math.max(open, shut));
  }
  else if (t < CLOSE[1]) {
    balance(g, t);
    const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, 1 - seg(t, CLOSE[0], CLOSE[1]));
  } else {
    ident(g, t, 1, { wordHit: t > WORD ? 1 - seg(t, WORD, WORD + .9) : 0, tagHit: t > TAG ? 1 - seg(t, TAG, TAG + .9) : 0, outro: ss(seg(t, 72.9, 73.5)) });
    const out = ss(seg(t, OUT[0], OUT[1]));
    if (out > 0) { g.save(); g.globalAlpha = out * .96; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.restore(); D.glow(g, CX, 870, 220 * (1 - out * .6), K.coupe, .5 * out * (1 - seg(t, 76.5, 76.95))); }
  }
}

// on-screen text for readcheck (subtitles are checked from the .srt)
function texts0(t) {
  const o = [], on = (id, text, a, b, box, pass = false) => { if (t >= a && t < b) o.push({ id, text, x0: box[0], y0: box[1], x1: box[2], y1: box[3], pass }); };
  on('word0', 'Knowtail L’ATELIER DU BARMAN', 2.2, 3.05, [200, 1210, 880, 1520], true);
  on('title1', 'Negroni', 0, DOORS_A[0], [300, 230, 780, 370]);
  on('ml', '30 60 90 ml', 4.3, DOORS_A[0], [820, 1000, 1000, 1280]);
  on('y1920', '1920', 14.02, MATCH, [440, 540, 640, 740]);
  on('paris', 'PARIS', 15.42, MATCH, [130, 210, 950, 480]);
  on('dial', '1947', 19.45, 20.1, [340, 1320, 740, 1470], true);
  on('title2', 'Negroni ITALIE · 1947', 21.1, 24.45, [300, 200, 780, 400]);
  on('cat', 'Short drink CATÉGORIE', 26.7, SC[1] - .35, [250, 220, 830, 380]);
  on('dial2', '0 5 10 15 20 CENTILITRES', 25.8, SC[1] - .35, [180, 640, 900, 1120], true);
  on('cl10', '10 cl', 29.78, SC[1] - .35, [600, 500, 760, 560]);
  on('ml90', '90 ml', NEEDLE[2] + .3, SC[1] - .35, [380, 1150, 700, 1350]);
  on('type', 'Before dinner TYPE', 33.5, SC[2] - .35, [220, 220, 860, 380]);
  on('apero', 'Apéritif', APERO + .3, SC[2] - .35, [330, 1330, 750, 1440]);
  on('repas', 'AVANT LE REPAS', APERO + .65, SC[2] - .35, [330, 1455, 750, 1500]);
  on('rocks', 'Rocks VERRERIE', 39.5, SC[3] - .35, [320, 220, 760, 380]);
  on('bas', 'BAS LARGE', LARGE + .3, SC[3] - .35, [130, 740, 900, 1120], true);
  on('cap', '25 – 35 cl', CAP + .4, SC[3] - .35, [320, 1370, 760, 1460]);
  on('direct', 'Le direct TECHNIQUE', 45.3, SC[4] - .35, [280, 220, 800, 380]);
  STEP.forEach((s, i) => on('step' + i, STEP_LBL[i], s + .25, i < 5 ? STEP[i + 1] : SC[4] - .35, [200, 1470, 880, 1510], true));   // echoes the voice and the numbered medallions
  on('equil', 'Équilibre TROIS PARTS ÉGALES', 59.3, CLOSE[0], [280, 220, 800, 380]);
  ROLE.forEach((s, i) => on('role' + i, ING[i] + ' ' + ROLE_LBL[i], s + .3, BLEND[1] + .1, [60, 600, 1020, 1380]));
  on('taste', 'Puissant Vineux Amer', TASTE[2] + .3, CLOSE[0], [140, 1380, 940, 1460]);
  on('tav', '26% ALCOOL', TAV + .4, CLOSE[0], [410, 800, 670, 1060]);
  on('word', 'Knowtail L’ATELIER DU BARMAN', CLOSE[1], DUR0, [200, 1210, 880, 1520]);
  on('health', 'L’abus d’alcool est dangereux pour la santé, à consommer avec modération.', 73.2, DUR0, [200, 1615, 880, 1685], true);
  return o;
}

// =====================================================================================
// THE FLORENCE LEGEND · inserted while the doors are shut after « son histoire » (old time INS)
// Everything of the base cut after INS plays DL seconds later. FL holds the beats of the three new lines (h1–h3):
// re-time them here when the voice changes (film time).
// =====================================================================================
const INS = 11.8, DL = 19.2;
export const DUR = DUR0 + DL;
const FL = {
  h1: 13.45, flor: 15.49, y1919: 16.55, casoni: 18.21,
  h2: 19.15, comte: 19.33, barman: 21.43, americano: 24.05, gin: 25.13, eau: 26.05,
  h3: 27.10, orange: 27.85, citron: 28.93, end: INS + DL,
};
const FL_SUBS = [
  [13.45, 14.79, 'La légende la plus connue'],
  [14.85, 17.15, 'nous emmène à Florence, vers 1919,'],
  [17.21, 18.80, 'au Caffè Casoni.'],
  [19.15, 20.61, 'Le comte Camillo Negroni'],
  [20.67, 23.25, 'y demande au barman, Fosco Scarselli,'],
  [23.31, 24.89, 'de corser son Americano :'],
  [24.95, 26.81, 'du gin à la place de l’eau gazeuse.'],
  [27.10, 28.17, 'Et une tranche d’orange,'],
  [28.23, 30.33, 'au lieu du citron, pour le distinguer.'],
];
const shiftT = t => (t < INS ? t : t + DL);
const SUB_SPLIT = 13.15;   // the cards of b1 (« …a pris des années ») stay: its voice is not moved, only the lines from c1 on
const SUBS1 = [...SUBS0.filter(s => s[0] < SUB_SPLIT), ...FL_SUBS, ...SUBS0.filter(s => s[0] >= SUB_SPLIT).map(([a, b, x]) => [a + DL, b + DL, x])];
const FIRENZE_T = [0, 1, 2, 3, 4, 5, 6].map(i => FL.flor + i * .07);

function events1() {
  const ev = events0().map(e => ({ ...e, t: shiftT(e.t) }));
  ev.push({ t: INS, type: 'insert', d: DL });
  ev.push({ t: INS + .05, type: 'doors_open' }, { t: FL.end - .35, type: 'doors_close' });
  FIRENZE_T.forEach((t, i) => ev.push({ t, type: 'bulb', i, note: ['D5', 'F5', 'A5', 'Bb5', 'A5', 'D6', 'F6'][i], v: .42 }));
  ev.push({ t: FL.y1919 - .3, type: 'badge' }, { t: FL.casoni - .4, type: 'sheen' });
  ev.push({ t: FL.h2 - .2, type: 'whoosh2' }, { t: FL.comte, type: 'title' }, { t: FL.barman, type: 'card' });
  ev.push({ t: FL.gin, type: 'swap' }, { t: FL.orange - .35, type: 'zest_off' }, { t: FL.orange, type: 'orange' });
  return ev.sort((a, b) => a.t - b.t);
}

// a Florentine skyline: tiled roofs, a ribbed dome on its drum, a bell tower, a crenellated palace tower (generic shapes)
function firenze(g, base, a) {
  if (a <= 0) return;
  const back = '#3A1426', front = '#2A0E1C';
  const draw = (pts, col) => { D.airbrush(g, pts, { base: col, dir: -2.3, rim: 1.4, alpha: a }); D.gline(g, pts, { w: 1, alpha: .5 * a }); };
  // the palace tower (left)
  const px = CX - 330;
  draw([[px - 140, base], [px - 140, base - 250], [px + 140, base - 250], [px + 140, base]], back);
  const tw = [[px - 34, base - 250], [px - 34, base - 560]];
  for (let i = 0; i < 5; i++) { const x = px - 46 + i * 23; tw.push([x, base - 560], [x, base - 590], [x + 12, base - 590], [x + 12, base - 560]); }
  tw.push([px + 46, base - 560], [px + 34, base - 560], [px + 34, base - 250]);
  draw(tw, back);
  // the bell tower
  const bx = CX - 130;
  draw([[bx - 36, base], [bx - 36, base - 600], [bx - 44, base - 600], [bx - 44, base - 616], [bx + 44, base - 616], [bx + 44, base - 600], [bx + 36, base - 600], [bx + 36, base]], back);
  // the dome: drum, pointed ribbed dome, lantern
  const dx = CX + 250, dr = 170, drumY = base - 230;
  const dome = [[dx - dr - 20, base], [dx - dr - 20, drumY], [dx - dr, drumY]];
  for (let i = 0; i <= 24; i++) { const k = i / 24, ang = Math.PI * k; dome.push([dx - Math.cos(ang) * dr, drumY - Math.pow(Math.sin(ang), .8) * dr * 1.25 - (k > .42 && k < .58 ? 6 : 0)]); }
  dome.push([dx + dr, drumY], [dx + dr + 20, drumY], [dx + dr + 20, base]);
  draw(dome, back);
  for (const k of [-.55, 0, .55]) D.gline(g, [[dx + k * dr, drumY], [dx + k * dr * .25, drumY - dr * 1.2]], { w: 1.4, alpha: .6 * a });
  draw([[dx - 16, drumY - dr * 1.24], [dx - 16, drumY - dr * 1.24 - 60], [dx, drumY - dr * 1.24 - 80], [dx + 16, drumY - dr * 1.24 - 60], [dx + 16, drumY - dr * 1.24]], back);
  // tiled roofs in front
  let x = -20, i = 0;
  while (x < W + 20) {
    const w = 120 + 90 * D.hash(i * 7.3 + 5), h = 90 + 110 * D.hash(i * 3.1 + 5);
    draw([[x, base + 40], [x, base + 40 - h], [x + w * .5, base + 40 - h - 34], [x + w, base + 40 - h], [x + w, base + 40]], front);
    for (let k = 0; k < 3; k++) if (D.hash(i * 11 + k) > .45) { g.save(); g.globalAlpha *= a * .85; g.fillStyle = C.bulb; g.fillRect(x + w * (.2 + .25 * k), base + 40 - h * .55, 6, 10); g.restore(); }
    x += w + 4; i++;
  }
}
let FSIGN = null;
function florenceA(g, t) {
  bg(g);
  D.sunburst(g, CX, 1080, { rays: 60, r0: 0, r1: 1700, mode: 'wedges', colorA: rgba('#C2683A', .09) });
  const sky = g.createLinearGradient(0, 600, 0, 1180); sky.addColorStop(0, 'rgba(194,104,58,0)'); sky.addColorStop(1, 'rgba(194,104,58,.32)'); g.fillStyle = sky; g.fillRect(0, 600, W, 600);
  firenze(g, 1180, ss(seg(t, INS + .1, INS + 1.1)));
  FSIGN = FSIGN || B.buildSign('FIRENZE', { size: 200, spacing: 19 });
  const s = 880 / FSIGN.w;
  B.drawSign(g, FSIGN, CX - FSIGN.w * s / 2, 200, s, { lit: B.litSequence(t, FIRENZE_T, { chaseFrom: FL.flor + 1.2, chaseSpeed: 12 }) });
  const bp = seg(t, FL.y1919 - .3, FL.y1919 + .45);
  if (bp > 0) T.yearBadge(g, '1919', CX, 620, 92, { p: bp });
  D.gline(g, [[60, 1490], [W - 60, 1490]], { w: 3 }); D.gline(g, [[90, 1504], [W - 90, 1504]], { w: 1.2 });
  D.fishScale(g, 60, 1510, W - 120, 220, 26, { stroke: rgba(C.gold1, .25), fillA: C.panelB, fillB: C.panelA });
  T.titleBar(g, 'Caffè Casoni', CX, 1350, { p: seg(t, FL.casoni - .6, FL.casoni + .5), size: 76, track: 2, sub: 'FLORENCE', subSize: 24, sheen: .45, wings: false, pad: 56 });
}
function coronet(g, cx, cy, p) {
  if (p <= 0) return;
  g.save(); g.globalAlpha *= ss(p);
  const w = 74, h = 54;
  const pts = [[cx - w, cy], [cx - w, cy - h * .45]];
  for (let i = 0; i < 5; i++) { const x = cx - w + (i + .5) * w * 2 / 5; pts.push([x - w * .2, cy - h * .45], [x, cy - h], [x + w * .2, cy - h * .45]); }
  pts.push([cx + w, cy - h * .45], [cx + w, cy], [cx - w, cy]);
  g.fillStyle = D.goldFlat(g, cx, cy - h / 2, w); g.fill(D.toPath(pts, true));
  D.gline(g, pts, { w: 1.6, closed: true });
  for (let i = 0; i < 5; i++) { const x = cx - w + (i + .5) * w * 2 / 5; g.beginPath(); g.arc(x, cy - h - 8, 8, 0, TAU); g.fillStyle = C.ivory; g.fill(); }
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx + (i - 1) * 46, cy - h * .22, 7, 0, TAU); g.fillStyle = '#B3122C'; g.fill(); }
  g.restore();
}
function florenceB(g, t) {
  bg(g);
  D.sunburst(g, CX, 980, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: rgba(C.gold1, .06) });
  D.chevrons(g, 0, W, 1530, { n: 9, h: 18, rows: 2, gap: 14, color: rgba(C.gold1, .22) });
  coronet(g, CX, 170, seg(t, FL.comte - .2, FL.comte + .4));
  T.titleBar(g, 'Comte Negroni', CX, 320, { p: seg(t, FL.comte - .2, FL.comte + 1.1), size: 92, track: 2, sub: 'CAFFÈ CASONI · FLORENCE 1919', subSize: 24, sheen: .45, wings: false, pad: 60 });
  // his Americano: bitter, vermouth and soda (bubbles), a lemon twist → gin instead of soda, an orange instead of the lemon
  const gx = 340, baseY = 1200, GW = 380, GH = 360, top = baseY - GH, lift = ss(seg(t, FL.h2, FL.h2 + .6));
  D.gline(g, [[gx - 240, baseY + 26], [gx + 240, baseY + 26]], { w: 3, alpha: lift });
  const sw = ss(seg(t, FL.gin, FL.gin + .6));
  const col = mix('#D0283A', '#B3122C', sw);
  const od = t < FL.orange - .22 ? null : (t < FL.orange ? -700 * (1 - ei(seg(t, FL.orange - .22, FL.orange))) : -16 * Math.sin(seg(t, FL.orange, FL.orange + .4) * Math.PI));
  g.save(); g.globalAlpha *= lift; g.translate(0, (1 - lift) * 40);
  const r = rocks(g, gx, baseY, GW, GH, { color: col, core: '#FF6A4D', level: .72, orange: od !== null, orangeDY: od ?? 0, liqA: lerp(.78, .93, sw) });
  // soda bubbles, gone once the gin replaces the soda
  const ba = 1 - sw;
  if (ba > 0) for (let i = 0; i < 16; i++) {
    const ph = (t * .55 + D.hash(i * 3.7)) % 1, bx = gx + (D.hash(i * 9.1) - .5) * GW * .7, by = lerp(baseY - GH * .2, r.ly + 10, ph);
    g.beginPath(); g.arc(bx + Math.sin(t * 4 + i) * 3, by, 3 + 3 * D.hash(i), 0, TAU); g.strokeStyle = rgba('#FFE9E0', .6 * ba * Math.sin(ph * Math.PI)); g.lineWidth = 1.4; g.stroke();
  }
  g.restore();
  // the lemon twist on the rim, flicked off before the orange lands
  const zo = seg(t, FL.orange - .35, FL.orange - .05);
  if (zo < 1) { g.save(); g.globalAlpha *= lift * (1 - zo); lemonTwist(g, gx + GW * .42 + zo * 160, top + 8 - ei(zo) * 260, 54); g.restore(); }
  if (od !== null && t > FL.orange - .02 && t < FL.orange + .35) D.sparkle(g, gx - 60, r.ly - 20, 30 * Math.sin(seg(t, FL.orange - .02, FL.orange + .35) * Math.PI));
  // the recipe card: AMERICANO → NEGRONI, the soda struck through, GIN in gold
  const ca = ss(seg(t, FL.barman - .4, FL.barman + .1)), cx = 800;
  if (ca > 0) {
    g.save(); g.globalAlpha *= ca;
    const card = D.rectPts(cx - 190, 640, 380, 580); g.fillStyle = rgba(C.panelB, .85); g.fill(D.toPath(card, true));
    D.gline(g, card, { w: 2.2 }); D.gline(g, D.rectPts(cx - 176, 654, 352, 552), { w: 1 });
    D.fan(g, cx, 640, 30, { a0: Math.PI, a1: TAU, ribs: 7, fill: C.gold1, ring: .3 });
    g.restore();
    goldWord(g, 'Americano', cx, 760, 58, ca * (1 - sw));
    goldWord(g, 'Negroni', cx, 760, 62, ca * sw);
    if (sw > 0 && sw < 1) D.glow(g, cx, 740, 200, C.glowCol, .3 * Math.sin(sw * Math.PI));
    D.gline(g, [[cx - 120, 800], [cx + 120, 800]], { w: 1.6, alpha: ca });
    ['BITTER', 'VERMOUTH', 'EAU GAZEUSE'].forEach((row, i) => {
      const ra = ss(seg(t, FL.barman - .25 + i * .15, FL.barman + .1 + i * .15)) * (i === 2 ? 1 - .65 * sw : 1);
      plainText(g, row, cx, 890 + i * 84, { size: 34, font: 'Josefin', weight: 600, color: C.ivory, track: 5, alpha: ra });
    });
    const st = eo(seg(t, FL.gin - .05, FL.gin + .3));
    if (st > 0) D.gline(g, [[cx - 150, 1046], [cx - 150 + 300 * st, 1046]], { w: 3, color: '#E8566B' });
    const gp = back(seg(t, FL.gin + .1, FL.gin + .5));
    if (gp > 0) { D.glow(g, cx, 1130, 120, C.glowCol, .3 * flash(t, FL.gin + .1, .8)); goldWord(g, 'Gin', cx, 1160, 74 * clamp(gp, 0, 1.2), 1); }
  }
}
function florence(g, t) {
  const cut = FL.h2 - .2, x = ss(seg(t, cut - .2, cut + .4));
  if (x < 1) florenceA(g, t);
  if (x > 0) { const [c, h] = layer('florB'); florenceB(h, t); g.save(); g.globalAlpha = x; g.drawImage(c, 0, 0); g.restore(); }
  doorLeaves(g, Math.max(1 - seg(t, INS + .05, INS + .5), seg(t, FL.end - .35, FL.end - .05)));
}

function renderFilm1(g, t) {
  if (t >= INS && t < FL.end) florence(g, t);
  else renderMain(g, t < INS ? t : t - DL);
  for (const [a, b, txt] of SUBS1) {
    if (t < a - .05 || t > b + .25) continue;
    T.subtitleCard(g, txt, { cx: CX, cy: 1610, size: 42, maxW: 1020, p: seg(t, a - .05, a + .2), out: seg(t, b, b + .25) });
  }
}

function texts1(t) {
  if (t >= INS && t < FL.end) {
    const o = [], on = (id, text, a, b, box, pass = false) => { if (t >= a && t < b) o.push({ id, text, x0: box[0], y0: box[1], x1: box[2], y1: box[3], pass }); };
    const cut = FL.h2 - .2, endB = FL.end - .35;
    on('firenze', 'FIRENZE', FL.flor + .4, cut, [100, 200, 980, 460]);
    on('y1919', '1919', FL.y1919 + .3, cut, [440, 520, 640, 720]);
    on('casoni', 'Caffè Casoni FLORENCE', FL.casoni + .3, cut, [280, 1270, 800, 1430], true);   // stays under the count's title
    on('comte', 'Comte Negroni CAFFÈ CASONI · FLORENCE 1919', FL.comte + 1.0, endB, [180, 220, 900, 420]);
    on('amer', 'Americano', FL.barman, FL.gin, [640, 700, 960, 780]);
    on('rows', 'BITTER VERMOUTH EAU GAZEUSE', FL.barman + .3, FL.gin, [640, 850, 960, 1060]);
    on('negr', 'Negroni', FL.gin + .5, endB, [640, 700, 960, 780]);
    on('gin', 'Gin', FL.gin + .5, endB, [700, 1090, 900, 1180]);
    return o;
  }
  const o = texts0(t < INS ? t : t - DL);
  return o.map(e => ({ ...e }));
}

// =====================================================================================
// THE TIME WARP · the voice is the full ElevenLabs take voix4/vo-elevenlabs.mp3, cut into 16 lines (voix4/starts.json).
// Everything above is timed on the previous takes; WARP pairs [film time, timeline time] match each word of the new take
// to the same word there (voix4/warp.json, from Whisper), so every beat lands on its word of the new voice.
// =====================================================================================
const WARP = [[0.0,0.0],[3.51,3.6],[3.93,4.02],[4.99,5.0],[5.41,5.42],[5.77,5.76],[6.71,6.64],[7.09,7.1],[8.8,8.65],[9.36,9.23],[9.68,9.59],[10.1,10.07],[10.78,10.77],[11.56,11.63],[12.08,12.13],[12.66,12.67],[14.04,13.61],[15.04,15.03],[15.42,15.49],[16.06,16.35],[17.38,17.25],[19.38,19.23],[20.2,20.03],[20.94,20.89],[21.32,21.43],[21.94,22.05],[22.26,22.45],[23.2,23.35],[23.78,23.87],[24.9,24.99],[25.42,25.47],[25.98,25.85],[27.16,27.15],[27.58,27.43],[27.96,27.85],[28.26,28.27],[29.06,29.33],[29.44,29.61],[32.12,32.7],[34.24,34.24],[34.92,34.96],[35.24,35.22],[35.58,35.56],[36.22,36.3],[36.62,36.6],[37.83,37.93],[38.15,38.27],[38.53,38.65],[39.31,39.39],[39.87,39.91],[40.53,40.53],[40.91,40.89],[41.49,41.31],[42.01,41.77],[42.59,42.33],[42.91,42.63],[43.25,43.01],[44.73,44.87],[45.89,45.97],[46.83,46.91],[47.27,47.29],[48.29,48.29],[48.63,48.55],[49.59,49.55],[49.93,49.81],[50.29,50.13],[51.64,51.4],[52.54,52.56],[53.58,53.54],[54.52,54.52],[54.92,54.92],[55.44,55.44],[55.82,55.8],[56.22,56.22],[57.62,57.81],[58.66,58.75],[59.58,59.61],[60.06,60.05],[60.52,60.51],[60.9,60.89],[61.3,61.31],[61.82,61.75],[62.14,62.05],[63.3,63.74],[64.52,64.6],[65.52,65.58],[65.92,65.94],[66.6,66.62],[67.1,67.1],[67.52,67.5],[67.84,67.82],[68.54,68.46],[69.0,68.92],[69.75,69.83],[70.49,70.59],[70.97,70.99],[71.37,71.37],[72.21,72.21],[72.57,72.57],[73.23,73.21],[73.63,73.61],[74.79,74.81],[75.25,75.25],[75.63,75.63],[76.01,75.97],[77.52,77.52],[79.62,79.56],[79.96,79.98],[80.7,80.72],[81.22,81.22],[82.12,82.12],[82.6,82.56],[83.96,84.05],[84.82,84.89],[85.14,85.23],[86.28,86.27],[86.62,86.65],[87.54,87.49],[88.12,88.11],[88.44,88.41],[92.41,92.49],[92.89,92.89],[96.2,96.2]];
function interp(t, a, b) {
  if (t <= WARP[0][a]) return WARP[0][b] + t - WARP[0][a];
  for (let i = 1; i < WARP.length; i++) if (t <= WARP[i][a]) { const p = WARP[i - 1], q = WARP[i]; return p[b] + (q[b] - p[b]) * (t - p[a]) / (q[a] - p[a]); }
  const l = WARP[WARP.length - 1]; return l[b] + t - l[a];
}
const M = t => interp(t, 0, 1), Minv = t => interp(t, 1, 0);
export const SUBS = SUBS1.map(([a, b, x]) => [+Minv(a).toFixed(3), +Minv(b).toFixed(3), x]);
export function events() { return events1().map(e => ({ ...e, t: Minv(e.t), ...(e.dur ? { dur: Minv(e.t + e.dur) - Minv(e.t) } : {}) })); }
export function renderFilm(g, t) { renderFilm1(g, M(t)); }
export function texts(t) { return texts1(M(t)); }

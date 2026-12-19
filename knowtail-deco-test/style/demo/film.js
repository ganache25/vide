// Knowtail Deco · demo film "Le Negroni en trois tiers" (1080×1920, 24 fps, ~28.5 s).
// Times are film seconds; the voice-over (voix/vo.wav) starts at VO = 2.0 s, cues from voix/words.json.
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import * as B from './engine/bulbs.js';
import { K, ground } from './knowtail.js';
import { coupe, rocks } from './glass.js';
const { C, seg, ss, eo, eio, ei, back, lerp, clamp, mix, rgba, TAU } = D;

export const W = 1080, H = 1920, VO = 2.0, DUR = 28.5;
const CX = W / 2;

// ---------- subtitles (film time), shorter than the spoken sentences so one card = one line ----------
export const SUBS = [
  [4.20, 5.20, 'Un tiers de gin.'],
  [5.38, 6.60, 'Un tiers de vermouth rouge.'],
  [6.72, 7.90, 'Un tiers de bitter.'],
  [8.12, 9.70, 'Le Negroni tient en trois gestes…'],
  [9.76, 10.84, 'mais son histoire, elle,'],
  [10.96, 12.30, 'a pris des années.'],
  [12.64, 14.22, 'À la fin des années 1920,'],
  [14.34, 15.12, 'à Paris,'],
  [15.22, 16.30, 'plusieurs recettes circulent,'],
  [16.38, 17.70, 'chacune à sa façon.'],
  [18.08, 19.44, 'Il faudra attendre 1947'],
  [19.46, 20.80, 'pour que la recette et son nom'],
  [20.82, 22.14, 'soient publiés pour la première fois,'],
  [22.16, 23.40, 'en Italie.'],
];

// ---------- the beats ----------
const POUR = [[4.25, 4.95], [5.45, 6.30], [6.75, 7.30]];           // gin, vermouth, bitter
const POUR_COL = ['#BFD8D2', '#8E1B2E', '#B3122C'];
const DOORS_A = [10.45, 11.75];                                      // close then open: three thirds → Paris
const PARIS = [14.36, 14.44, 14.50, 14.56, 14.62];                  // one letter per syllable beat of "Paris"
const GLASSES3 = [15.45, 15.95, 16.55];
const MATCH = 17.75;                                                // 1920 badge → year dial
const LAND = 18.95;                                                 // the dial lands on 1947 with the word
const CLOSE = [23.45, 23.95];                                       // leaves close back on the ident

export function events() {
  const ev = [];
  ev.push({ t: 0.0, type: 'jingle' }, { t: 1.15, type: 'ting' });
  ev.push({ t: 3.05, type: 'doors_open' });
  POUR.forEach(([a, b], i) => ev.push({ t: a, type: 'pour', dur: b - a, i }, { t: a + .02, type: 'bulb', i }));
  ev.push({ t: 4.0, type: 'ice' });
  ev.push({ t: 8.55, type: 'orange' }, { t: 7.4, type: 'title' });
  ev.push({ t: DOORS_A[0], type: 'doors_close' }, { t: DOORS_A[1] - .45, type: 'doors_open' });
  ev.push({ t: 12.95, type: 'badge' });
  PARIS.forEach((t, i) => ev.push({ t, type: 'bulb', i }));
  GLASSES3.forEach((t, i) => ev.push({ t, type: 'glass_set', i }));
  ev.push({ t: MATCH, type: 'whoosh' }, { t: LAND, type: 'land' });
  ev.push({ t: 19.6, type: 'reveal' }, { t: 22.3, type: 'sheen' });
  ev.push({ t: CLOSE[0], type: 'doors_close' }, { t: 24.1, type: 'jingle_end' }, { t: 27.2, type: 'lights_out' });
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
  zoom(g, CX, 1150, lerp(1.0, 1.07, ss(seg(t, 3.3, 10.5))));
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
  lvl = lvl * .72 + ss(seg(t, 8.55, 8.9)) * .02;
  const od = t < 8.4 ? null : (t < 8.62 ? -700 * (1 - ei(seg(t, 8.4, 8.62))) : -16 * Math.sin(seg(t, 8.62, 9.0) * Math.PI) * (1 - seg(t, 8.62, 9.0)));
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
  if (od !== null && t > 8.6 && t < 8.95) D.sparkle(g, CX - 90, 965, 30 * Math.sin(seg(t, 8.6, 8.95) * Math.PI));
  g.restore();
  T.titleBar(g, 'Negroni', CX, 300, { p: seg(t, 7.35, 8.55), size: 112, track: 2, sheen: .45, wings: false, pad: 70 });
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
  const tilt = ss(seg(t, 14.9, 15.6)) * 260;     // the camera tilts down from the sign to the bar
  g.save(); g.translate(0, -tilt);
  D.sunburst(g, CX, 1080, { rays: 60, r0: 0, r1: 1700, mode: 'wedges', colorA: rgba(C.emerald, .10) });
  // night sky toward deep emerald near the horizon (STYLE.md §2)
  const sky = g.createLinearGradient(0, 600, 0, 1180); sky.addColorStop(0, rgba(C.emeraldD, 0)); sky.addColorStop(1, rgba(C.emeraldD, .55)); g.fillStyle = sky; g.fillRect(0, 600, W, 600);
  skyline(g, 1180, ss(seg(t, 11.2, 12.2)));
  // the sign PARIS, letter by letter
  PSIGN = PSIGN || B.buildSign('PARIS', { size: 230, spacing: 19 });
  const s = 820 / PSIGN.w;
  B.drawSign(g, PSIGN, CX - PSIGN.w * s / 2, 210, s, { lit: B.litSequence(t, PARIS, { chaseFrom: 15.4, chaseSpeed: 12 }) });
  // the year badge of the decade
  const bp = seg(t, 12.85, 13.6);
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
  const pull = ss(seg(t, 19.45, 20.3));            // pull back from the dial to the bar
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
    D.archFrame(g, CX, 1440, 820, 1160, { rings: 3, gap: 14, steps: 3, crown: 'round', fill: rgba(C.ink, .7), part: ss(seg(t, 19.5, 20.6)) });
    D.gline(g, [[CX - 330, 1350], [CX + 330, 1350]], { w: 3 }); D.gline(g, [[CX - 300, 1362], [CX + 300, 1362]], { w: 1.2 });
    T.yearBadge(g, '1947', CX, 560, 84, { p: seg(t, 19.8, 20.6) });
    rocks(g, CX, 1330, 430, 400, { color: '#B3122C', core: '#FF6A4D', level: .74 });
    D.sparkle(g, CX + 205, 935, 26 * ss(seg(t, 20.4, 20.8)));
    g.restore();
    T.titleBar(g, 'Negroni', CX, 300, { p: seg(t, 19.6, 21.0), size: 112, track: 2, sub: 'ITALIE · 1947', subSize: 28, sheen: lerp(-.2, 1.2, seg(t, 22.2, 22.9)), wings: false, pad: 70 });
  }
}

// ---------- the film ----------
export function renderFilm(g, t) {
  if (t < 3.05) { ident(g, t, seg(t, .1, 2.9)); }
  else if (t < 3.75) {
    thirds(g, t);
    const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, seg(t, 3.05, 3.75));
  }
  else if (t < DOORS_A[0] + .25) { thirds(g, t); doorLeaves(g, seg(t, DOORS_A[0], DOORS_A[0] + .3)); }
  else if (t < MATCH) { paris(g, t); doorLeaves(g, 1 - seg(t, DOORS_A[1] - .45, DOORS_A[1])); }
  else if (t < CLOSE[0]) years(g, t);
  else if (t < CLOSE[1]) {
    years(g, t);
    const [c, h] = layer('ident'); ident(h, t, 1); splitLeaves(g, c, 1 - seg(t, CLOSE[0], CLOSE[1]));
  } else {
    ident(g, t, 1, { wordHit: 1 - seg(t, 24.1, 25.0), tagHit: t > 25.1 ? 1 - seg(t, 25.1, 26.0) : 0, outro: ss(seg(t, 24.4, 25.0)) });
    // the lights go out: everything dims to the coupe's last glow (STYLE.md §11 ending)
    const out = ss(seg(t, 27.2, 28.3));
    if (out > 0) { g.save(); g.globalAlpha = out * .96; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.restore(); D.glow(g, CX, 870, 220 * (1 - out * .6), K.coupe, .5 * out * (1 - seg(t, 28.1, 28.5))); }
  }
  // subtitles, lower third
  for (const [a, b, txt] of SUBS) {
    if (t < a - .05 || t > b + .25) continue;
    T.subtitleCard(g, txt, { cx: CX, cy: 1585, size: 44, maxW: 1000, p: seg(t, a - .05, a + .2), out: seg(t, b, b + .25) });
  }
}

// on-screen text for readcheck (subtitles are checked from the .srt)
export function texts(t) {
  const o = [];
  if (t >= 2.2 && t < 3.05) o.push({ id: 'word0', text: 'Knowtail L’ATELIER DU BARMAN', x0: 200, y0: 1210, x1: 880, y1: 1520, pass: true });
  if (t >= 23.95) o.push({ id: 'word', text: 'Knowtail L’ATELIER DU BARMAN', x0: 200, y0: 1210, x1: 880, y1: 1520 });
  if (t >= 24.6) o.push({ id: 'health', text: 'L’abus d’alcool est dangereux pour la santé, à consommer avec modération.', x0: 200, y0: 1615, x1: 880, y1: 1685, pass: true });
  if (t >= 8.37 && t < DOORS_A[0]) o.push({ id: 'title1', text: 'Negroni', x0: 300, y0: 230, x1: 780, y1: 370 });
  if (t >= 4.3 && t < DOORS_A[0]) o.push({ id: 'ml', text: '30 60 90 ml', x0: 820, y0: 1000, x1: 1000, y1: 1280 });
  if (t >= 13.3 && t < MATCH) o.push({ id: 'y1920', text: '1920', x0: 440, y0: 540, x1: 640, y1: 740 });
  if (t >= 14.7 && t < MATCH) o.push({ id: 'paris', text: 'PARIS', x0: 130, y0: 210, x1: 950, y1: 480 });
  if (t >= 18.95 && t < 19.6) o.push({ id: 'dial', text: '1947', x0: 340, y0: 1320, x1: 740, y1: 1470, pass: true });
  if (t >= 20.6 && t < CLOSE[0]) o.push({ id: 'title2', text: 'Negroni ITALIE · 1947', x0: 300, y0: 200, x1: 780, y1: 400 });
  return o;
}

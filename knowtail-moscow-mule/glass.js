// Knowtail Deco · the hero glass. Cocktail glasses drawn the Art Deco way: crystal as a faint airbrushed volume,
// a champagne-gold keyline, the liquid as the one colour, the exact garnish. Deterministic, no state.
import { C, TAU, lerp, clamp, mix, rgba, gline, airbrush, glow, toPath, arcPts, sparkle, hash } from './engine/deco.js';

const ell = (cx, cy, rx, ry, a0 = 0, a1 = TAU, n = 64) => arcPts(cx, cy, rx, a0, a1, n, ry);

// crystal: a faint vertical airbrush (lit left), never opaque
function crystal(g, path, x0, x1, a = 1) {
  const gr = g.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, rgba(C.ivory, .20 * a)); gr.addColorStop(.18, rgba(C.ivory, .07 * a));
  gr.addColorStop(.7, rgba(C.ivory, .03 * a)); gr.addColorStop(1, rgba(C.ivory, .13 * a));
  g.save(); g.fillStyle = gr; g.fill(path); g.restore();
}
function streak(g, x, y0, y1, w, a = .55) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, rgba(C.goldHi, 0)); gr.addColorStop(.3, rgba(C.goldHi, a)); gr.addColorStop(1, rgba(C.goldHi, 0));
  g.save(); g.fillStyle = gr; g.fillRect(x - w / 2, y0, w, y1 - y0); g.restore();
}
// the liquid, with a lit core so a red drink still reads on a dark ground (STYLE.md §9)
function liquid(g, path, bb, col, { core = null, alpha = 1 } = {}) {
  const [x0, y0, x1, y1] = bb, cx = (x0 + x1) / 2;
  g.save(); g.globalAlpha *= alpha;
  airbrush(g, path, { base: col, dark: mix(col, '#000000', .7), light: mix(col, core || '#ffffff', .45), radial: [cx - (x1 - x0) * .12, lerp(y0, y1, .35), Math.max(x1 - x0, y1 - y0) * .8] });
  g.restore();
}

// Coupe. cx, rimY: centre of the rim; R: half rim width. o.level 0..1 fills the bowl. o.zest: lemon twist on the rim.
export function coupe(g, cx, rimY, R, o = {}) {
  const { color = '#E0607E', level = .82, bubbles = 7, zest = true, t = 0 } = o;
  const D = R * .62, ry = R * .1, stemH = R * 1.22, footRx = R * .6, footRy = R * .1;
  const bowl = []; for (let i = 0; i <= 64; i++) { const u = -1 + 2 * i / 64; bowl.push([cx + R * u, rimY + D * Math.sqrt(1 - u * u)]); }
  const bottom = rimY + D, footY = bottom + stemH;
  // contact shadow + glow behind
  g.save(); g.translate(cx, footY + footRy * 1.4); g.scale(1, .12); glow(g, 0, 0, R * 1.1, '#000000', .55); g.restore();
  glow(g, cx, rimY + D * .4, R * 1.6, color, .16);
  // foot and stem
  const foot = toPath(ell(cx, footY, footRx, footRy), true);
  crystal(g, foot, cx - footRx, cx + footRx, 2.6);
  gline(g, ell(cx, footY, footRx, footRy), { w: 2.2, closed: true });
  const sw = R * .045, stem = [[cx - sw, bottom], [cx - sw * .8, footY - footRy * .4], [cx + sw * .8, footY - footRy * .4], [cx + sw, bottom]];
  crystal(g, toPath(stem, true), cx - sw, cx + sw, 2.5);
  gline(g, [[cx - sw, bottom - 2], [cx - sw * .8, footY - footRy * .7]], { w: 1.8 });
  gline(g, [[cx + sw, bottom - 2], [cx + sw * .8, footY - footRy * .7]], { w: 1.8 });
  // bowl crystal
  const bowlP = toPath([...bowl, [cx - R, rimY]], true);
  crystal(g, bowlP, cx - R, cx + R);
  // liquid: the bowl below the level, with a surface ellipse
  if (level > 0) {
    const ly = rimY + D * (1 - level), q = (ly - rimY) / D, uL = Math.sqrt(Math.max(0, 1 - q * q)) * .985;
    const pts = []; for (let i = 0; i <= 48; i++) { const u = -uL + 2 * uL * i / 48; pts.push([cx + R * u, rimY + D * Math.sqrt(1 - u * u)]); }
    const lp = toPath(pts, true); liquid(g, lp, [cx - R * uL, ly, cx + R * uL, bottom], color, { core: o.core || null });
    const sry = ry * uL;
    g.save(); g.fillStyle = mix(color, '#ffffff', .25); g.globalAlpha *= .9; g.fill(toPath(ell(cx, ly, R * uL, sry), true)); g.restore();
    gline(g, ell(cx, ly, R * uL, sry, Math.PI * .05, Math.PI * .95, 40), { w: 1.2, color: mix(color, '#ffffff', .6) });
    for (let i = 0; i < bubbles; i++) {
      const bx = cx + R * uL * (hash(i * 3.7) * 1.4 - .7), by = lerp(ly + sry * 2, bottom - D * .18, hash(i * 5.1 + 1)) - ((t * 40 + i * 30) % 40);
      g.beginPath(); g.arc(bx, by, R * (.018 + .02 * hash(i)), 0, TAU); g.fillStyle = rgba(C.ivory, .55); g.fill();
    }
  }
  // highlights, rim and keyline
  streak(g, cx - R * .55, rimY + ry, rimY + D * .8, R * .07, .45);
  gline(g, [...bowl], { w: 2.6, sheen: .35 });
  gline(g, ell(cx, rimY, R, ry), { w: 2, closed: true, sheen: .6 });
  if (zest) lemonTwist(g, cx + R * .78, rimY - R * .02, R * .3);
  return { bottom, footY };
}

// Expressed lemon zest twist hooked on the rim (the app's "9"-shaped garnish), in its own colour.
export function lemonTwist(g, x, y, s, col = '#E9C02C') {
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const k = i / 60, a = -Math.PI * .6 + k * TAU * 1.15, r = s * (.55 - .25 * k);
    pts.push([x + Math.cos(a) * r + k * s * .15, y - s * .55 + Math.sin(a) * r * .9 + k * s * .9]);
  }
  gline(g, pts, { w: s * .26, color: mix(col, '#000000', .25), cap: 'round' });
  gline(g, pts, { w: s * .17, color: col, cap: 'round' });
  gline(g, pts.slice(5, 30), { w: s * .05, color: mix(col, '#ffffff', .6), cap: 'round' });
}

// Rocks (old-fashioned) glass with ice and a half orange slice. cx, baseY: bottom centre; W top width; H height.
export function rocks(g, cx, baseY, W, H, o = {}) {
  const { color = '#B3122C', core = '#FF6A4D', level = .72, ice = true, orange = true, orangeDY = 0, liqA = .93, iceDY = 0 } = o;
  const top = baseY - H, wB = W * .44, wT = W * .5, ry = W * .075, heavy = H * .16;
  const L = (y) => lerp(wB, wT, (baseY - y) / H); // half-width at height y
  g.save(); g.translate(cx, baseY + ry * .5); g.scale(1, .2); glow(g, 0, 0, W * .8, '#000000', .75); g.restore();
  glow(g, cx, baseY - H * .45, W * 1.1, color, .2);
  const bodyP = toPath([[cx - wT, top], [cx + wT, top], [cx + wB, baseY], ...ell(cx, baseY, wB, ry, 0, Math.PI, 32), [cx - wB, baseY]], true);
  crystal(g, bodyP, cx - wT, cx + wT, 1.2);
  // liquid
  const inner = 0.9, floorY = baseY - heavy, ly = floorY - (floorY - top) * level;
  const lp = toPath([[cx - L(ly) * inner, ly], [cx + L(ly) * inner, ly], [cx + L(floorY) * inner, floorY], ...ell(cx, floorY, L(floorY) * inner, ry * .8, 0, Math.PI, 24), [cx - L(floorY) * inner, floorY]], true);
  if (orange) orangeHalf(g, cx - W * .06, ly + W * .02 + orangeDY, W * .3, -.18 + orangeDY * .002);
  if (level > .01) liquid(g, lp, [cx - W / 2, ly, cx + W / 2, floorY], color, { core, alpha: liqA });
  if (ice) [[-.17, -.02, .26, .3], [.15, .05, .24, -.25], [.02, .22, .22, .12]].forEach(([dx, dy, s, r], i) => iceCube(g, cx + dx * W, Math.min(ly, floorY - W * .12) + dy * W + iceDY * (1 + .35 * i), s * W, r + iceDY * .0008 * (i - 1), color));
  // liquid surface
  if (level > .01) {
  g.save(); g.globalAlpha *= .55; g.fillStyle = mix(color, core, .5); g.fill(toPath(ell(cx, ly, L(ly) * inner, ry * .9), true)); g.restore();
  gline(g, ell(cx, ly, L(ly) * inner, ry * .9, Math.PI * .02, Math.PI * .98, 40), { w: 1.3, color: mix(core, '#ffffff', .5) });
  }
  // heavy base: refracted bands
  for (let i = 0; i < 3; i++) gline(g, ell(cx, lerp(floorY, baseY, (i + 1) / 4), lerp(L(floorY), wB, (i + 1) / 4) * .92, ry * .8, 0, Math.PI, 32), { w: .9, alpha: .5 });
  streak(g, cx - wT * .72, top + ry, baseY - heavy * .3, W * .05, .5);
  streak(g, cx + wT * .62, top + H * .25, baseY - H * .3, W * .02, .35);
  // keylines
  gline(g, [[cx - wT, top], [cx - wB, baseY]], { w: 2.6 });
  gline(g, [[cx + wT, top], [cx + wB, baseY]], { w: 2.6 });
  gline(g, ell(cx, baseY, wB, ry, 0, Math.PI, 32), { w: 2.6 });
  gline(g, ell(cx, top, wT, ry), { w: 2, closed: true, sheen: .6 });
  gline(g, ell(cx, floorY, L(floorY) * inner, ry * .8, 0, Math.PI, 32), { w: 1.2, alpha: .7 });
  return { top, ly };
}

function iceCube(g, x, y, s, rot, tint) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const h = s / 2, d = s * .28;
  const front = [[-h, -h + d], [h - d, -h + d], [h - d, h], [-h, h]], topF = [[-h, -h + d], [-h + d, -h], [h, -h], [h - d, -h + d]], side = [[h - d, -h + d], [h, -h], [h, h - d], [h - d, h]];
  const tone = mix(tint, '#ffffff', .55), fill = (p, a) => { g.fillStyle = rgba(tone, a); g.fill(toPath(p, true)); };
  fill(front, .22); fill(topF, .42); fill(side, .14);
  for (const p of [front, topF, side]) { g.strokeStyle = rgba(C.goldHi, .55); g.lineWidth = 1.2; g.stroke(toPath(p, true)); }
  g.restore();
}

// Half orange wheel: the garnish is also a fan, the motif the style already owns.
export function orangeHalf(g, x, y, r, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const rind = '#E8741C', pith = '#F6E3B4', flesh = '#F59A2B';
  g.beginPath(); g.arc(0, 0, r, Math.PI, TAU); g.closePath(); g.fillStyle = rind; g.fill();
  g.beginPath(); g.arc(0, 0, r * .9, Math.PI, TAU); g.closePath(); g.fillStyle = pith; g.fill();
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI + (i + .06) * Math.PI / n, a1 = Math.PI + (i + .94) * Math.PI / n;
    g.beginPath(); g.moveTo(Math.cos((a0 + a1) / 2) * r * .1, Math.sin((a0 + a1) / 2) * r * .1); g.arc(0, 0, r * .84, a0, a1); g.closePath();
    const gr = g.createRadialGradient(0, 0, r * .1, 0, 0, r * .84); gr.addColorStop(0, '#FFD37A'); gr.addColorStop(1, flesh); g.fillStyle = gr; g.fill();
  }
  gline(g, arcPts(0, 0, r, Math.PI, TAU, 40), { w: 2, color: mix(rind, '#000000', .3) });
  g.restore();
}

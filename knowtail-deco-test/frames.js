// Knowtail Deco · style frames (1080×1920). ?pal=knowtail (default) or ?pal=base for the side-by-side check.
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
import { K, isK, ground } from './knowtail.js';
import { coupe, rocks } from './glass.js';
const { C } = D;
const W = 1080, H = 1920;

function bg(g) {
  const gr = ground();
  D.ground(g, W, H, { top: gr.top, bot: gr.bot, vig: .5 });
}
function plainText(g, txt, x, y, { size, font, weight = '', color, track = 0, alpha = 1 }) {
  g.save(); g.globalAlpha *= alpha; g.font = `${weight} ${size}px ${font}`.trim(); if ('letterSpacing' in g) g.letterSpacing = `${track}px`;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(txt, x + track / 2 + size * .02, y + size * .04);
  g.fillStyle = color; g.fillText(txt, x + track / 2, y); g.restore();
}

// 1 · The Knowtail ident: the app's opening screen redrawn in deco, at the moment the coupe is full.
export function ident(g, t = 0) {
  bg(g);
  const cx = W / 2, cy = 900, dy = 80;
  D.sunburst(g, cx, cy, { rays: 64, r0: 260, r1: 1500, mode: 'wedges', colorA: D.rgba(C.gold1, .07) });
  D.sunburst(g, cx, cy, { rays: 48, r0: 300, r1: 520, mode: 'lines', w: 1.4, alpha: .55 });
  D.archFrame(g, cx, 1090 + dy, 560, 760, { rings: 2, gap: 14, steps: 3, crown: 'round', burst: false, fill: D.rgba(C.ink, .6) });
  coupe(g, cx, 700 + dy, 190, { color: isK() ? K.coupe : C.burgL, level: .84, t });
  const yW = 1270 + dy;
  if (isK()) plainText(g, 'Knowtail', cx, yW, { size: 150, font: 'DMSerif', color: K.bg });
  else T.goldText(g, 'KNOWTAIL', cx, yW, { size: 132, font: 'Limelight', track: 6 });
  D.gline(g, [[cx - 66, yW + 64], [cx + 66, yW + 64]], { w: 4, sheen: .5 });
  plainText(g, 'L’ATELIER DU BARMAN', cx, yW + 150, { size: 38, font: 'Josefin', weight: 600, color: isK() ? K.rose : C.ivoryD, track: 12 });
  D.fan(g, cx - 390, yW + 137, 22, { a0: Math.PI / 2, a1: Math.PI * 1.5, ribs: 5, fill: C.gold1, ring: .3 });
  D.fan(g, cx + 390, yW + 137, 22, { a0: -Math.PI / 2, a1: Math.PI / 2, ribs: 5, fill: C.gold1, ring: .3 });
  D.sparkle(g, cx + 205, 610 + dy, 30);
  D.vignette(g, W, H, .35);
}

// 2 · An episode frame: the Negroni, the one colour in a champagne-gold bar.
export function hero(g, t = 0) {
  bg(g);
  const cx = W / 2;
  D.sunburst(g, cx, 1180, { rays: 72, r0: 0, r1: 1800, mode: 'wedges', colorA: D.rgba(C.gold1, .06) });
  D.chevrons(g, 0, W, 1462, { n: 9, h: 18, rows: 2, gap: 14, color: D.rgba(C.gold1, .35) });
  D.archFrame(g, cx, 1440, 820, 1160, { rings: 3, gap: 14, steps: 3, crown: 'round', fill: D.rgba(C.ink, .7) });
  T.yearBadge(g, '1947', cx, 560, 84);
  // the bar top the glass stands on
  D.gline(g, [[cx - 330, 1350], [cx + 330, 1350]], { w: 3 }); D.gline(g, [[cx - 300, 1362], [cx + 300, 1362]], { w: 1.2 });
  rocks(g, cx, 1330, 430, 400, { color: '#B3122C', core: '#FF6A4D', level: .72 });
  D.sparkle(g, cx + 205, 935, 26); D.sparkle(g, cx - 230, 1010, 16, { alpha: .8 });
  T.titleBar(g, isK() ? 'Negroni' : 'NEGRONI', cx, 300, { p: 1, size: 112, track: isK() ? 2 : 6, sub: 'UN CLASSIQUE EN TROIS TIERS', subSize: 26, sheen: .45, wings: false, pad: 60 });
  T.subtitleCard(g, 'La recette est publiée en Italie en 1947.', { cx, cy: 1585, size: 44, maxW: 980 });
  D.vignette(g, W, H, .3);
}

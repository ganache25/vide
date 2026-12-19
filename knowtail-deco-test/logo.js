// Knowtail · square profile picture (1080×1080, drawn in the top square of the 1080×1920 page).
// ?scene=logo.pp&word=1 : the coupe and the word ; word=0 : the coupe alone. Safe inside the round crop of social apps.
import * as D from './engine/deco.js';
import { K } from './knowtail.js';
import { coupe } from './glass.js';
const { C, rgba } = D;
export function pp(g, t, q = {}) {
  const S = 1080, cx = S / 2, word = q.word !== '0';
  const gr = g.createRadialGradient(cx, S * .38, 0, cx, S * .5, S * .75);
  gr.addColorStop(0, K.scene[0]); gr.addColorStop(.55, K.scene[1]); gr.addColorStop(1, K.scene[2]);
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  const gy = word ? 470 : 515, R = word ? 230 : 270;
  D.sunburst(g, cx, gy, { rays: 48, r0: R * 1.25, r1: R * 2.1, mode: 'lines', w: 1.6, alpha: .35 });
  D.glow(g, cx, gy + R * .3, R * 1.8, K.coupe, .18);
  coupe(g, cx, gy - R * .55, R, { color: K.coupe, level: .84, zest: true, bubbles: 6, t: 1 });
  if (word) {
    g.save(); g.font = '150px DMSerif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText('Knowtail', cx + 3, 905); g.fillStyle = K.bg; g.fillText('Knowtail', cx, 900); g.restore();
    D.gline(g, [[cx - 70, 950], [cx + 70, 950]], { w: 4 });
  }
}

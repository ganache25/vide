import { applyPalette } from './knowtail.js';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['80px Limelight', '80px Poiret', '600 40px Josefin', '400 40px Josefin', '80px Italiana', '80px DMSerif'].map(f => document.fonts.load(f)));
applyPalette(Q.get('pal') || 'knowtail');
const mods = {};
let film = null;
if (!Q.has('scene')) {
  film = await import('./' + (Q.get('film') || 'film_mm') + '.js');
  window.EV = film.events(); window.DUR = film.DUR; window.TEXTS = film.texts;
}
window.render = async t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  applyPalette(Q.get('pal') || 'knowtail');
  if (film) { g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); film.renderFilm(g, t); return; }
  const [file, fn] = Q.get('scene').split('.');
  const m = mods[file] || (mods[file] = await import('./' + file + '.js'));
  g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
  await m[fn](g, t, Object.fromEntries(Q));
};
if (!window.DUR) window.DUR = 1;
window.READY = true;

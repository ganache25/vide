import { applyPalette } from './knowtail.js';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['80px Limelight', '80px Poiret', '600 40px Josefin', '400 40px Josefin', '80px Italiana', '80px DMSerif'].map(f => document.fonts.load(f)));
const mods = {};
window.render = async t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  applyPalette(Q.get('pal') || 'knowtail');
  const [file, fn] = (Q.get('scene') || 'frames.hero').split('.');
  const m = mods[file] || (mods[file] = await import('./' + file + '.js'));
  g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
  await m[fn](g, t, Object.fromEntries(Q));
};
window.DUR = 1;
window.READY = true;

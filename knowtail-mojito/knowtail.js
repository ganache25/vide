// Knowtail Deco · palette and type. applyPalette('knowtail') sets the engine's colours to the Knowtail app's
// (src/theme.ts); applyPalette('base') restores the Art Deco originals, for the side-by-side check.
import { C } from './engine/deco.js';
import { FONTS } from './engine/type.js';

const BASE = { ...C };
const BASE_FONTS = { ...FONTS };

export const K = {
  // app colours (src/theme.ts)
  bg: '#FBF8F6', accent: '#7A1F3D', accentL: '#9A2B50', accentD: '#56122A', or: '#C2A06A',
  rose: '#F3D5DD', coupe: '#E0607E', scene: ['#8B2648', '#5A1430', '#2E0915'],
  // Knowtail Deco grounds: lacquer black tinted bordeaux
  groundTop: '#2A0A16', groundBot: '#0E0408', zest: '#E9C02C', zestD: '#9C7A12',
};

const KNOWTAIL = {
  ink: '#0A0306', black: '#14060B',
  gold0: '#6B5530', gold1: '#C2A06A', gold2: '#EBD9AE', goldHi: '#FFF6E2',
  ivory: '#FBF8F6', ivoryD: '#D9C9C4',
  burg: '#7A1F3D', burgD: '#3E0C1F', burgL: '#9A2B50',
  panelA: '#24091A', panelB: '#0A0306', glowCol: '#F0D9A8', glowRGB: '240,217,168',
};

export let PAL = 'knowtail';
export function applyPalette(name = 'knowtail') {
  PAL = name;
  Object.assign(C, BASE, name === 'knowtail' ? KNOWTAIL : {});
  Object.assign(FONTS, BASE_FONTS, name === 'knowtail' ? { title: 'DMSerif' } : {});
}
export const isK = () => PAL === 'knowtail';
export const ground = () => isK() ? { top: K.groundTop, bot: K.groundBot } : { top: '#14110c', bot: '#060504' };

// Static instances of Archivo (variable wdth/wght) generated for the exact
// width/weight pairs the design uses. React Native can't select variable axes,
// so each pair is its own family: `Archivo-<width>-<weight>`.
export const FONT_FILES = {
  'Archivo-100-400': require('../../assets/fonts/Archivo-100-400.ttf'),
  'Archivo-100-500': require('../../assets/fonts/Archivo-100-500.ttf'),
  'Archivo-100-550': require('../../assets/fonts/Archivo-100-550.ttf'),
  'Archivo-100-600': require('../../assets/fonts/Archivo-100-600.ttf'),
  'Archivo-100-650': require('../../assets/fonts/Archivo-100-650.ttf'),
  'Archivo-100-700': require('../../assets/fonts/Archivo-100-700.ttf'),
  'Archivo-100-750': require('../../assets/fonts/Archivo-100-750.ttf'),
  'Archivo-100-800': require('../../assets/fonts/Archivo-100-800.ttf'),
  'Archivo-108-700': require('../../assets/fonts/Archivo-108-700.ttf'),
  'Archivo-110-650': require('../../assets/fonts/Archivo-110-650.ttf'),
  'Archivo-110-700': require('../../assets/fonts/Archivo-110-700.ttf'),
  'Archivo-112-700': require('../../assets/fonts/Archivo-112-700.ttf'),
  'Archivo-115-700': require('../../assets/fonts/Archivo-115-700.ttf'),
  'Archivo-120-700': require('../../assets/fonts/Archivo-120-700.ttf'),
  'Archivo-122-700': require('../../assets/fonts/Archivo-122-700.ttf'),
  'Archivo-125-800': require('../../assets/fonts/Archivo-125-800.ttf'),
};

const AVAILABLE: Record<number, number[]> = {
  100: [400, 500, 550, 600, 650, 700, 750, 800],
  108: [700],
  110: [650, 700],
  112: [700],
  115: [700],
  120: [700],
  122: [700],
  125: [800],
};

/** Font family for a CSS-style weight and font-stretch percentage. */
export function fontFamily(weight = 400, stretch = 100) {
  const wd = AVAILABLE[stretch] ? stretch : 100;
  const ws = AVAILABLE[wd];
  const w = ws.reduce((b, x) => (Math.abs(x - weight) < Math.abs(b - weight) ? x : b), ws[0]);
  return `Archivo-${wd}-${w}`;
}

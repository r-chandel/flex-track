import type { SetEntry, Unit } from './types.ts';

export const LB_PER_KG = 2.20462;
export const nf = (n: number) => Math.round(n).toLocaleString('en-US');
export const volF = (v: number) => (v >= 10000 ? (v / 1000).toFixed(1) + 'k' : nf(v));
/** kg → display value in the chosen unit. */
export const disp = (kg: number, u: Unit) => (u === 'lb' ? Math.round(kg * LB_PER_KG) : Number(kg.toFixed(1)));
/** Display value in the chosen unit → kg (rounded to 0.1). */
export const toKg = (v: number, u: Unit) => Math.round((u === 'lb' ? v / LB_PER_KG : v) * 10) / 10;
export const setStr = (x: SetEntry, u: Unit) => (x.w ? disp(x.w, u) : 'BW') + ' × ' + x.r;
export const plural = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's');
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('') || '?';

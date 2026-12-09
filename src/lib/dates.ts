import type { WeekStart } from './types.ts';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DOWS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Parse a `YYYY-MM-DD` key into a local Date. */
export const pk = (k: string) => {
  const a = k.split('-').map(Number);
  return new Date(a[0], a[1] - 1, a[2]);
};
/** Format a Date as a `YYYY-MM-DD` key. */
export const kd = (d: Date) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const addD = (k: string, n: number) => {
  const d = pk(k);
  d.setDate(d.getDate() + n);
  return kd(d);
};
/** Whole days from b to a. */
export const dd = (a: string, b: string) => Math.round((pk(a).getTime() - pk(b).getTime()) / 864e5);
export const todayKey = () => kd(new Date());

export const fShort = (k: string) => {
  const d = pk(k);
  return DOWS[d.getDay()].slice(0, 3) + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3);
};
export const fLong = (k: string) => {
  const d = pk(k);
  return DOWS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
};
export const fDM = (k: string) => {
  const d = pk(k);
  return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3);
};
export const relDay = (k: string, today: string) => {
  const n = dd(k, today);
  return n === 0 ? 'Today' : n === -1 ? 'Yesterday' : n === 1 ? 'Tomorrow' : n < 0 ? -n + ' days ago' : 'In ' + n + ' days';
};
/** Key of the first day of the week containing k. */
export const wsKey = (k: string, ws: WeekStart) => {
  const d = pk(k);
  const off = ws === 'Mon' ? (d.getDay() + 6) % 7 : d.getDay();
  return addD(k, -off);
};
export const monthLabel = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return MONTHS[m - 1] + ' ' + y;
};
export const shiftMonth = (ym: string, n: number) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
};
export const dowHeaders = (ws: WeekStart) => (ws === 'Mon' ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6]).map((i) => DOWS[i].slice(0, 2));

/** Calendar grid keys for a month (always whole weeks). */
export const monthGrid = (ym: string, ws: WeekStart) => {
  const [y, m] = ym.split('-').map(Number);
  const first = kd(new Date(y, m - 1, 1));
  const fd = pk(first);
  const off = ws === 'Mon' ? (fd.getDay() + 6) % 7 : fd.getDay();
  const dim = new Date(y, m, 0).getDate();
  const n = Math.ceil((off + dim) / 7) * 7;
  const start = addD(first, -off);
  return Array.from({ length: n }, (_, i) => {
    const k = addD(start, i);
    const d = pk(k);
    return { key: k, day: d.getDate(), inMonth: d.getMonth() === m - 1 };
  });
};

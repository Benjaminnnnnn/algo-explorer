/**
 * The drawing vocabulary. A topic describes each step as a list of keyed items, and `Stage` glides
 * items with the same key from one step to the next, so no topic contains any animation code.
 */
export type Point = [number, number];

interface Base {
  /** Identity between steps. */
  k: string;
  tone?: string;
  hue?: string;
  o?: number;
  /** Where a new item flies in from. Without it, the item fades in. */
  from?: Point;
  /** Draw above everything else. */
  top?: number | boolean;
  bold?: number | boolean;
  dim?: number | boolean;
  solid?: number | boolean;
  bare?: number | boolean;
  label?: string | number;
  fs?: number;
}
export type Item = Base &
  (
    | { t: 'box'; x: number; y: number; w: number; h: number; r?: number }
    | { t: 'cup'; x: number; y: number; w: number; h: number }
    | { t: 'text'; x: number; y: number; anchor?: 'start' | 'middle' | 'end' }
    | { t: 'pin'; x: number; y: number; side?: number }
    | { t: 'queen'; x: number; y: number; s: number }
    | { t: 'line'; x1: number; y1: number; x2: number; y2: number; w?: number; arrow?: number }
    | { t: 'arc'; x1: number; x2: number; y: number; h: number }
  );
type Look = Partial<Base> & {
  r?: number;
  w?: number;
  arrow?: number;
  side?: number;
  anchor?: 'start' | 'middle' | 'end';
};

/** A box centred on (x, y). */
export const box = (k: string, x: number, y: number, w: number, h: number, look: Look = {}): Item =>
  ({ k, t: 'box', x: x - w / 2, y: y - h / 2, w, h, r: Math.min(10, h / 4), ...look }) as Item;
/** A circle centred on (x, y). */
export const dot = (k: string, x: number, y: number, r: number, look: Look = {}): Item =>
  box(k, x, y, 2 * r, 2 * r, { r, ...look });
export const text = (k: string, x: number, y: number, label: string | number, look: Look = {}): Item =>
  ({ k, t: 'text', x, y, label, fs: 15, ...look }) as Item;
export const line = (k: string, x1: number, y1: number, x2: number, y2: number, look: Look = {}): Item =>
  ({ k, t: 'line', x1, y1, x2, y2, ...look }) as Item;
/** A line between two points that stops short of each, leaving room for the nodes there. */
export const link = (
  k: string,
  [x1, y1]: Point,
  [x2, y2]: Point,
  start: number,
  end: number,
  look: Look = {},
): Item => {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1,
    ux = (x2 - x1) / d,
    uy = (y2 - y1) / d;
  return line(k, x1 + ux * start, y1 + uy * start, x2 - ux * end, y2 - uy * end, look);
};
export const arc = (k: string, x1: number, x2: number, y: number, h: number, look: Look = {}): Item =>
  ({ k, t: 'arc', x1, x2, y, h, ...look }) as Item;
/** A small labelled arrow pointing at (x, y): up from below, or right from the left with `side`. */
export const pin = (k: string, x: number, y: number, label: string, look: Look = {}): Item =>
  ({ k, t: 'pin', x, y, label, ...look }) as Item;

/** Cell size and centres for n cells in one centred row. */
export const row = (n: number, W: number, max = 80, gap = 8) => {
  const c = Math.min(max, (W - 32) / n - gap);
  return { c, gap, at: (i: number) => W / 2 + (i - (n - 1) / 2) * (c + gap) };
};
/** Label size that suits a cell. */
export const fit = (cell: number) => Math.max(11, Math.min(24, cell * 0.42));

export const range = (n: number) => [...Array(n).keys()];
export const fill = <T = number>(n: number, value: T = 0 as T): T[] => Array(n).fill(value);

export const rnd = (n: number) => Math.floor(Math.random() * n);
export const pick = <T>(from: T[]) => from[rnd(from.length)];
export const mix = <T>(from: T[]) => {
  const a = [...from];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** n different whole numbers from lo to hi. */
export const some = (n: number, lo: number, hi: number) =>
  mix(range(hi - lo + 1))
    .slice(0, n)
    .map((x) => x + lo);

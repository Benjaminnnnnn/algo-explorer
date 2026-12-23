/** Parsers for typed-in input. Each returns null when the text doesn't fit its hint. */
interface Field {
  label: string;
  hint: string;
  parse(text: string): unknown;
}

const numbers = (text: string, least: number, most: number, lo: number, hi: number) => {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  const ok =
    parts.length >= least &&
    parts.length <= most &&
    parts.every((p) => /^\d+$/.test(p) && +p >= lo && +p <= hi);
  return ok ? parts.map(Number) : null;
};
const list = (label: string, hint: string, ...limits: [number, number, number, number]): Field => ({
  label,
  hint,
  parse: (t) => numbers(t, ...limits),
});
const single = (label: string, lo: number, hi: number): Field => ({
  label,
  hint: `a number from ${lo} to ${hi}`,
  parse: (t) => numbers(t, 1, 1, lo, hi)?.[0] ?? null,
});
const ascending = (a: number[] | null) => a && [...new Set(a)].sort((x, y) => x - y);

export const FIELDS = {
  str: {
    label: 'Text',
    hint: '1 to 12 characters',
    parse: (t) => (t.length > 0 && t.length < 13 ? t : null),
  },
  brackets: {
    label: 'Brackets',
    hint: '1 to 12 of ( ) [ ] { }',
    parse: (t) => (/^[()[\]{}]{1,12}$/.test(t) ? t : null),
  },
  nums: {
    label: 'Numbers',
    hint: '2 to 10 different numbers from 1 to 99',
    parse: (t) => {
      const a = numbers(t, 2, 10, 1, 99);
      return a && new Set(a).size === a.length ? a : null;
    },
  },
  sorted: {
    label: 'Numbers',
    hint: '2 to 15 numbers from 0 to 99',
    parse: (t) => ascending(numbers(t, 2, 15, 0, 99)),
  },
  coins: {
    label: 'Coins',
    hint: '1 to 3 coins from 1 to 12',
    parse: (t) => ascending(numbers(t, 1, 3, 1, 12)),
  },
  bars: list('Heights', '2 to 12 numbers from 1 to 20', 2, 12, 1, 20),
  temps: list('Temperatures', '2 to 12 numbers from 1 to 120', 2, 12, 1, 120),
  jumps: list('Jumps', '2 to 12 numbers from 0 to 9', 2, 12, 0, 9),
  num: single('Target', 0, 199),
  amount: single('Amount', 1, 14),
  k: single('k', 1, 6),
} satisfies Record<string, Field>;
export type FieldType = keyof typeof FIELDS;

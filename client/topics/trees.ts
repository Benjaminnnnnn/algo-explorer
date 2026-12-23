import { dot, fit, line, range, some, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { t: number[] };
type Step = { line: number; flipped: number[]; now?: number };

/** The tree is stored level by level, so the children of i sit at 2i + 1 and 2i + 2. */
const parent = (i: number) => (i - 1) >> 1;

export default defineTopic<Input, Step>({
  title: 'Invert Binary Tree',
  leetcode: 226,
  goal: 'Mirror the whole tree',
  time: 'O(n)',
  space: 'O(h)',
  code: `def invert(node):
    if not node:
        return None
    node.left, node.right = node.right, node.left
    invert(node.left)
    invert(node.right)
    return node`,
  first: { t: [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15] },
  preview: 0.5,
  random: () => ({ t: some(15, 1, 40) }),

  caption: (s) =>
    s.line === 7 ? 'Mirrored' : s.now === undefined ? 'Start at the top' : 'Swap left and right',

  run({ t }) {
    const flipped: number[] = [],
      steps: Step[] = [{ line: 1, flipped: [] }],
      mirrored: number[] = [];
    const invert = (i: number) => {
      if (2 * i + 1 >= t.length) return;
      flipped.push(i);
      steps.push({ line: 4, flipped: [...flipped], now: i });
      invert(2 * i + 2);
      invert(2 * i + 1);
    };
    const read = (i: number) => {
      if (i >= t.length) return;
      read(2 * i + 2);
      mirrored.push(t[i]);
      read(2 * i + 1);
    };
    invert(0);
    read(0);
    steps.push({ line: 7, flipped: [...flipped] });
    return { steps, answer: mirrored };
  },

  draw(v, s, run, W, H) {
    const n = v.t.length,
      depth = Math.log2(n + 1),
      spots: Point[] = [],
      z = Math.min(27, W / 26),
      items: Item[] = [];
    const place = (i: number, lo: number, hi: number, d: number) => {
      if (i >= n) return;
      const mid = (lo + hi) / 2,
        [left, right] = s.flipped.includes(i) ? [2 * i + 2, 2 * i + 1] : [2 * i + 1, 2 * i + 2];
      spots[i] = [mid, 38 + (d * (H - 76)) / (depth - 1)];
      place(left, lo, mid, d + 1);
      place(right, mid, hi, d + 1);
    };
    place(0, 10, W - 10, 0);
    // Each half keeps its colour, so you can see the sides change places.
    const half = (i: number): string | undefined => (i > 2 ? half(parent(i)) : [undefined, 'on', 'l1'][i]);
    range(n)
      .slice(1)
      .forEach((i) =>
        items.push(
          line('e' + i, ...spots[parent(i)], ...spots[i], {
            w: 2.5,
            hue: parent(i) === s.now ? 'now' : undefined,
          }),
        ),
      );
    spots.forEach((p, i) =>
      items.push(
        dot('n' + i, ...p, z, {
          label: v.t[i],
          fs: fit(z * 1.9),
          tone: i === s.now ? 'now' : half(i),
          solid: 1,
        }),
      ),
    );
    return items;
  },
});

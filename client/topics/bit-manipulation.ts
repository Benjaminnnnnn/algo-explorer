import { box, fit, line, mix, range, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { nums: number[] };
type Step = { line: number; i: number; r: number; was: number; end?: boolean };

export default defineTopic<Input, Step>({
  title: 'Single Number',
  leetcode: 136,
  goal: 'Every number comes twice, except one',
  time: 'O(n)',
  space: 'O(1)',
  code: `def single_number(nums):
    result = 0
    for n in nums:
        result ^= n
    return result`,
  first: { nums: [5, 3, 9, 5, 3] },
  preview: 0.5,
  random: () => {
    const [a, b, c] = mix(range(15)).map((x) => x + 1);
    return { nums: mix([a, a, b, b, c]) };
  },

  caption: (s) =>
    s.end
      ? `Pairs cancel out, so ${s.r} is left`
      : s.i < 0
        ? 'Start with all zeros'
        : 'Each 1 flips the bit at the bottom',

  run({ nums }) {
    let r = 0;
    const steps: Step[] = [{ line: 2, i: -1, r, was: 0 }];
    nums.forEach((x, i) => {
      const was = r;
      r ^= x;
      steps.push({ line: 4, i, r, was });
    });
    steps.push({ line: 5, i: nums.length, r, was: r, end: true });
    return { steps, answer: r };
  },

  draw(v, s, run, W, H) {
    const n = v.nums.length,
      u = Math.min((H - 34) / (n + 1), 68),
      c = u - 8,
      x0 = W / 2 - 1.5 * (u + 8),
      at = (b: number) => x0 + b * (u + 8) + u * 0.4,
      items: Item[] = [],
      bits = (x: number) => [8, 4, 2, 1].map((b) => (x & b ? 1 : 0)),
      y = (i: number) => 6 + u * (i + 0.5);
    v.nums.forEach((x, i) => {
      const now = i === s.i,
        past = i < s.i;
      items.push(
        text('n' + i, at(0) - u * 1.25, y(i), x, {
          fs: 22,
          bold: 1,
          hue: now ? 'now' : s.end && x === s.r ? 'ans' : undefined,
        }),
      );
      bits(x).forEach((b, k) =>
        items.push(
          box(`b${i}${k}`, at(k), y(i), c, c, {
            label: b,
            fs: fit(c),
            tone: b ? (now ? 'now' : s.end && x === s.r ? 'ans' : past ? 'seen' : 'on') : 'none',
            o: past && !(s.end && x === s.r) ? 0.4 : 1,
          }),
        ),
      );
    });
    const yr = H - 6 - u / 2;
    items.push(
      line('cut', at(0) - u * 1.6, yr - u / 2 - 7, at(3) + u * 0.6, yr - u / 2 - 7, { w: 2 }),
      text('rn', at(0) - u * 1.25, yr, s.r, { fs: 24, bold: 1, hue: s.end ? 'ans' : undefined }),
    );
    const was = bits(s.was);
    bits(s.r).forEach((b, k) =>
      items.push(
        box('r' + k, at(k), yr, c, c, {
          label: b,
          fs: fit(c),
          tone: s.end ? (b ? 'ans' : 'none') : b !== was[k] ? 'now' : b ? 'on' : 'none',
        }),
      ),
    );
    return items;
  },
});

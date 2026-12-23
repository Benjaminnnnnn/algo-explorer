import { box, fit, range, rnd, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { nums: number[]; i: number; j: number };
type Step = { line: number; k: number; q: number };

export default defineTopic<Input, Step, { P: number[] }>({
  title: 'Range Sum Query',
  leetcode: 303,
  goal: 'Add up any stretch in one step',
  time: 'O(1) per query',
  space: 'O(n)',
  code: `def build(nums):
    prefix = [0]
    for n in nums:
        prefix.append(prefix[-1] + n)
    return prefix

def range_sum(prefix, i, j):
    return prefix[j + 1] - prefix[i]`,
  first: { nums: [3, 5, 2, 6, 4, 1, 5], i: 2, j: 4 },
  preview: 1,
  random: () => {
    const i = 1 + rnd(4);
    return { nums: range(7).map(() => 1 + rnd(7)), i, j: i + 1 + rnd(6 - i) };
  },

  caption: (s, v, run) =>
    [
      s.k ? 'Each total is the last one plus the next number' : 'Keep a running total',
      'What does this part add up to?',
      'Take the total up to its end',
      `Minus the total before it: ${run.P[v.j + 1]} − ${run.P[v.i]} = ${run.answer}`,
    ][s.q],

  run({ nums, i, j }) {
    const P = [0],
      steps: Step[] = [{ line: 2, k: 0, q: 0 }];
    nums.forEach((x, k) => {
      P.push(P[k] + x);
      steps.push({ line: 4, k: k + 1, q: 0 });
    });
    [1, 2, 3].forEach((q) => steps.push({ line: q === 1 ? 7 : 8, k: nums.length, q }));
    return { steps, P, answer: P[j + 1] - P[i] };
  },

  draw(v, s, run, W, H) {
    const a = v.nums,
      n = a.length,
      u = Math.min(84, (W - 20) / (n + 1)),
      c = u - 8,
      at = (k: number) => W / 2 + (k - (n - 1) / 2) * u,
      y = H * 0.2,
      py = H * 0.5,
      sy = H * 0.82,
      items: Item[] = [],
      P = run.P,
      z = Math.min(26, P[n] ? (W - 40) / P[n] : 0),
      x0 = W / 2 - (P[n] * z) / 2,
      { i, j } = v,
      end = s.q === 3;
    if (s.q)
      items.push({
        k: 'frame',
        t: 'box',
        x: at(i) - u / 2 - 3,
        y: y - c / 2 - 9,
        w: (j - i + 1) * u + 6,
        h: c + 18,
        r: 16,
        tone: end ? 'frame-ans' : 'frame',
      });
    a.forEach((x, k) =>
      items.push(
        box('c' + k, at(k), y, c, c, {
          label: x,
          fs: fit(c),
          tone: end && k >= i && k <= j ? 'ans' : !s.q && k === s.k - 1 ? 'now' : undefined,
        }),
      ),
    );
    items.push(text('pt', at(0) - u * 0.92, py - 38, 'running total', { dim: 1, anchor: 'start' }));
    range(s.k + 1).forEach((k) =>
      items.push(
        box('p' + k, at(k) - u / 2, py, Math.min(c, 52), 38, {
          r: 19,
          label: P[k],
          fs: Math.min(18, c * 0.44),
          tone: !s.q
            ? k === s.k
              ? 'now'
              : 'on'
            : k === j + 1 && s.q > 1
              ? 'now'
              : k === i && end
                ? 'bad'
                : 'on',
        }),
      ),
    );
    range(s.k).forEach((k) =>
      items.push({
        k: 's' + k,
        t: 'box',
        x: x0 + P[k] * z + 1,
        y: sy - 21,
        w: a[k] * z - 2,
        h: 42,
        r: 7,
        label: a[k],
        fs: Math.min(18, 8 + a[k] * z * 0.3),
        tone: end
          ? k > j
            ? undefined
            : k < i
              ? 'out'
              : 'ans'
          : s.q === 2
            ? k <= j
              ? 'on'
              : undefined
            : !s.q && k === s.k - 1
              ? 'now'
              : 'on',
      }),
    );
    return items;
  },
});

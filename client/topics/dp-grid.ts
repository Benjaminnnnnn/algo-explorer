import { box, fit, line, range, rnd, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { R: number; C: number };
type Step = { line: number; d: number[]; at: number; end?: boolean };

export default defineTopic<Input, Step>({
  title: 'Unique Paths',
  leetcode: 62,
  goal: 'Ways to the corner, moving right or down',
  time: 'O(rows × cols)',
  space: 'O(rows × cols)',
  code: `def unique_paths(rows, cols):
    dp = [[1] * cols for _ in range(rows)]
    for r in range(1, rows):
        for c in range(1, cols):
            dp[r][c] = dp[r-1][c] + dp[r][c-1]
    return dp[-1][-1]`,
  first: { R: 4, C: 6 },
  preview: 0.6,
  random: () => ({ R: 3 + rnd(2), C: 4 + rnd(3) }),

  caption: (s, v, run) =>
    s.end
      ? `${run.answer} ways to the corner`
      : s.at < 0
        ? 'Only one way along each edge'
        : `Above plus left: ${s.d[s.at - v.C]} + ${s.d[s.at - 1]} = ${s.d[s.at]}`,

  run({ R, C }) {
    const d: number[] = range(R * C).map((k) => (k < C || k % C === 0 ? 1 : 0)),
      steps: Step[] = [{ line: 2, d: [...d], at: -1 }];
    for (let k = C; k < R * C; k++)
      if (k % C) {
        d[k] = d[k - C] + d[k - 1];
        steps.push({ line: 5, d: [...d], at: k });
      }
    steps.push({ line: 6, d: [...d], at: R * C - 1, end: true });
    return { steps, answer: d.at(-1) };
  },

  draw(v, s, run, W, H) {
    const { R, C } = v,
      c = Math.min((H - 24) / R, (W - 24) / C, 104),
      at = (k: number): Point => [
        W / 2 + ((k % C) - (C - 1) / 2) * c,
        H / 2 + (((k / C) | 0) - (R - 1) / 2) * c,
      ],
      items: Item[] = [];
    s.d.forEach((x, k) => {
      const [a, b] = at(k),
        src = !s.end && s.at >= 0 && (k === s.at - 1 || k === s.at - C);
      items.push(
        box('c' + k, a, b, c - 7, c - 7, {
          label: x || '',
          fs: fit(c),
          tone: k === s.at ? (s.end ? 'ans' : 'now') : src ? 'on' : x ? undefined : 'none',
        }),
      );
    });
    if (!s.end && s.at >= 0) {
      const [a, b] = at(s.at);
      items.push(
        line('u', a, b - c * 0.68, a, b - c * 0.36, { arrow: 1, w: 4, hue: 'blue', top: 1 }),
        line('l', a - c * 0.68, b, a - c * 0.36, b, { arrow: 1, w: 4, hue: 'blue', top: 1 }),
      );
    }
    return items;
  },
});

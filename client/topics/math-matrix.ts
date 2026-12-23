import { box, fit, range, rnd, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { n: number };
type Step = { line: number; g: number[]; hot: number[]; flip?: boolean; end?: boolean };

export default defineTopic<Input, Step>({
  title: 'Rotate Image',
  leetcode: 48,
  goal: 'Turn a grid by a quarter',
  time: 'O(n²)',
  space: 'O(1)',
  code: `def rotate(m):
    n = len(m)
    for r in range(n):
        for c in range(r + 1, n):
            m[r][c], m[c][r] = m[c][r], m[r][c]
    for row in m:
        row.reverse()`,
  first: { n: 4 },
  preview: 0.42,
  random: () => ({ n: 3 + rnd(3) }),

  caption: (s) =>
    s.end
      ? 'Turned a quarter to the right'
      : s.flip
        ? 'Swap across the diagonal'
        : s.line === 1
          ? 'Watch the coloured rows'
          : 'Reverse each row',

  run({ n }) {
    const g = range(n * n),
      steps: Step[] = [{ line: 1, g: [...g], hot: [] }];
    for (let r = 0; r < n; r++)
      for (let c = r + 1; c < n; c++) {
        const a = r * n + c,
          b = c * n + r;
        [g[a], g[b]] = [g[b], g[a]];
        steps.push({ line: 5, flip: true, g: [...g], hot: [g[a], g[b]] });
      }
    for (let r = 0; r < n; r++) {
      const q = g.slice(r * n, r * n + n).reverse();
      q.forEach((x, c) => (g[r * n + c] = x));
      steps.push({ line: 7, g: [...g], hot: q });
    }
    steps.push({ line: 7, end: true, g: [...g], hot: [] });
    return { steps, answer: g };
  },

  draw(v, s, run, W, H) {
    const n = v.n,
      c = Math.min((H - 20) / n, (W - 20) / n, 104),
      at = (k: number): Point => [
        W / 2 + ((k % n) - (n - 1) / 2) * c,
        H / 2 + (((k / n) | 0) - (n - 1) / 2) * c,
      ],
      tones = ['l0', 'l1', 'l2', 'done', 'out'],
      items: Item[] = [];
    s.g.forEach((x, k) => {
      const [a, b] = at(k),
        hot = s.hot.includes(x);
      items.push(
        box('c' + x, a, b, c - 8, c - 8, {
          label: x + 1,
          fs: fit(c),
          tone: tones[(x / n) | 0],
          top: hot ? 1 : 0,
          bold: hot,
        }),
      );
      if (hot) items.push({ ...box('h' + k, a, b, c - 1, c - 1, { tone: 'ring-now', r: 13 }) });
    });
    return items;
  },
});

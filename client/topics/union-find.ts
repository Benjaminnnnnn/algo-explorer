import { dot, fill, line, mix, range, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { n: number; edges: number[][] };
type Step = { line: number; k: number; hue: number[]; bad?: boolean };

const LINKS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [4, 5],
  [5, 6],
  [6, 7],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

export default defineTopic<Input, Step>({
  title: 'Redundant Connection',
  leetcode: 684,
  goal: 'Which link closes a loop?',
  time: 'O(n log n)',
  space: 'O(n)',
  code: `def redundant(n, edges):
    parent = list(range(n + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        x, y = find(a), find(b)
        if x == y:
            return [a, b]
        parent[x] = y`,
  first: {
    n: 8,
    edges: [
      [0, 1],
      [5, 6],
      [3, 7],
      [2, 6],
      [0, 4],
      [2, 3],
      [1, 2],
      [1, 5],
    ],
  },
  preview: 0.62,
  random: () => ({ n: 8, edges: mix(LINKS) }),

  caption: (s) =>
    s.bad
      ? 'Same group already, so this link makes a loop'
      : s.k < 0
        ? 'Everyone starts alone'
        : 'Different groups, so join them',

  run({ n, edges }) {
    const g = range(n),
      hue = fill(n, -1),
      steps: Step[] = [{ line: 2, k: -1, hue: [...hue] }],
      size = (r: number) => g.filter((x) => x === r).length;
    for (let k = 0; k < edges.length; k++) {
      const [a, b] = edges[k];
      if (g[a] === g[b]) {
        steps.push({ line: 11, k, bad: true, hue: [...hue] });
        return { steps, answer: edges[k] };
      }
      const free = [0, 1, 2, 3].find((c) => !hue.includes(c))!,
        big = size(g[a]) >= size(g[b]) ? a : b,
        h = hue[big] < 0 ? free : hue[big],
        ra = g[a],
        rb = g[b];
      range(n).forEach((i) => {
        if (g[i] === ra || g[i] === rb) {
          g[i] = rb;
          hue[i] = h;
        }
      });
      steps.push({ line: 12, k, hue: [...hue] });
    }
    return { steps, answer: null };
  },

  draw(v, s, run, W, H) {
    const P = [
        [0.1, 0.3],
        [0.36, 0.16],
        [0.64, 0.2],
        [0.9, 0.32],
        [0.12, 0.78],
        [0.38, 0.72],
        [0.63, 0.78],
        [0.89, 0.8],
      ].map(([x, y]): Point => [W / 2 + (x - 0.5) * Math.min(W - 24, 760), y * H]),
      z = Math.min(30, W / 15),
      tones = ['l0', 'l1', 'l2', 'done'],
      items: Item[] = [];
    v.edges.forEach(([a, b], k) => {
      const last = run.steps.at(-1)!.k;
      if (k > last) return;
      const p = P[a],
        q = P[b];
      items.push(
        line(
          'e' + a + b,
          ...p,
          ...q,
          k > s.k
            ? { w: 2, hue: 'grid' }
            : { w: k === s.k ? 7 : 4, hue: k === s.k ? (s.bad ? 'bad' : 'now') : undefined },
        ),
      );
    });
    P.forEach(([x, y], i) => {
      const hot = s.k >= 0 && v.edges[s.k].includes(i);
      if (hot) items.push(dot('h' + i, x, y, z + 6, { tone: s.bad ? 'ring-bad' : 'ring-now' }));
      items.push(dot('n' + i, x, y, z, { label: i + 1, fs: 20, solid: 1, tone: tones[s.hue[i]] }));
    });
    return items;
  },
});

import { box, fit, mix, range } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { nums: number[] };
type Step = {
  line: number;
  pos: number[][];
  hot: number[];
  L: number[];
  R: number[];
  merge?: boolean;
  end?: boolean;
};

export default defineTopic<Input, Step>({
  title: 'Sort an Array',
  leetcode: 912,
  goal: 'Split, sort the halves, merge them back',
  time: 'O(n log n)',
  space: 'O(n)',
  code: `def merge_sort(a):
    if len(a) < 2:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])
    out: number[] = []
    while left and right:
        side = min(left, right)
        out.append(side.pop(0))
    return out + left + right`,
  first: { nums: [6, 3, 8, 1, 7, 2, 5, 4] },
  preview: 0.42,
  random: () => ({
    nums: mix(range(20))
      .slice(0, 8)
      .map((x) => x + 1),
  }),

  caption: (s) =>
    s.end
      ? 'Sorted'
      : s.merge
        ? s.hot.length > 1
          ? 'One side is empty, so take the rest'
          : 'Take the smaller front number'
        : s.line === 1
          ? 'A shuffled list'
          : 'Split in half',

  run({ nums: a }) {
    const pos = a.map((_, i) => [0, i]),
      steps: Step[] = [],
      put = (o: Partial<Step> & { line: number }) =>
        steps.push({ pos: pos.map((p) => [...p]), hot: [], L: [], R: [], ...o });
    put({ line: 1 });
    const go = (ids: number[], d: number, lo: number): number[] => {
      if (ids.length < 2) return ids;
      const m = ids.length >> 1;
      ids.forEach((id) => (pos[id][0] = d + 1));
      put({ line: 4, L: ids.slice(0, m), R: ids.slice(m) });
      const L = [...go(ids.slice(0, m), d + 1, lo)],
        R = [...go(ids.slice(m), d + 1, lo + m)],
        out: number[] = [],
        l0 = [...L],
        r0 = [...R],
        take = (id: number) => {
          pos[id] = [d, lo + out.length];
          out.push(id);
        };
      while (L.length && R.length) {
        const id = (a[L[0]] <= a[R[0]] ? L : R).shift()!,
          hot = [id];
        take(id);
        const rest = !L.length || !R.length;
        if (rest)
          [...L, ...R].forEach((x) => {
            hot.push(x);
            take(x);
          });
        put({ line: rest ? 11 : 10, merge: true, hot, L: l0, R: r0 });
      }
      return out;
    };
    const out = go(range(a.length), 0, 0);
    put({ line: 11, end: true });
    return { steps, answer: out.map((i) => a[i]) };
  },

  draw(v, s, run, W, H) {
    const n = v.nums.length,
      g = Math.min(26, W / 34),
      c = Math.min(66, (W - 24 - (n - 1) * g) / n),
      y = (d: number) => H * (0.13 + 0.245 * d);
    return v.nums.map((x, i) => {
      const [d, k] = s.pos[i],
        size = n >> d,
        b = Math.floor(k / size);
      return box(
        'c' + i,
        W / 2 + (k - (n - 1) / 2) * c + (b - (2 ** d - 1) / 2) * g,
        y(d),
        c - 4,
        Math.min(c - 4, H * 0.19),
        {
          label: x,
          fs: fit(c),
          tone: s.end
            ? 'ans'
            : s.hot.includes(i)
              ? 'now'
              : s.L.includes(i)
                ? 'l0'
                : s.R.includes(i)
                  ? 'l1'
                  : undefined,
        },
      );
    });
  },
});

import { line, pin, range, rnd, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { heights: number[] };
type Step = { line: number; l: number; r: number; best: [number, number]; done?: boolean };

export default defineTopic<Input, Step>({
  title: 'Container With Most Water',
  leetcode: 11,
  goal: 'Two walls that hold the most water',
  time: 'O(n)',
  space: 'O(1)',
  fields: { heights: 'bars' },
  code: `def max_area(h):
    l, r = 0, len(h) - 1
    best = 0
    while l < r:
        area = (r - l) * min(h[l], h[r])
        best = max(best, area)
        if h[l] < h[r]:
            l += 1
        else:
            r -= 1
    return best`,
  first: { heights: [2, 8, 5, 3, 6, 4, 7, 3, 9, 4] },
  preview: 0.5,
  random: () => ({ heights: range(10).map(() => 1 + rnd(9)) }),

  caption: (s) =>
    s.done
      ? 'The most water'
      : s.line === 6
        ? 'Best so far. Now move the shorter wall'
        : 'Move the shorter wall',

  run({ heights: h }) {
    const steps: Step[] = [];
    let l = 0,
      r = h.length - 1,
      most = -1,
      best: [number, number] = [l, r];

    while (l < r) {
      const area = (r - l) * Math.min(h[l], h[r]),
        better = area > most;
      if (better) {
        most = area;
        best = [l, r];
      }
      steps.push({ line: better ? 6 : 5, l, r, best });
      if (h[l] < h[r]) l++;
      else r--;
    }

    steps.push({ line: 11, l: best[0], r: best[1], best, done: true });
    return { steps, answer: most };
  },

  draw(v, s, run, W, H) {
    const a = v.heights,
      n = a.length,
      gap = Math.min(84, (W - 40) / n),
      at = (i: number) => W / 2 + (i - (n - 1) / 2) * gap,
      foot = H - 62,
      unit = (foot - 40) / Math.max(...a),
      items: Item[] = [],
      { l, r, done } = s,
      w = Math.min(26, gap * 0.42);
    const level = (i: number, j: number) => Math.min(a[i], a[j]) * unit,
      pool = level(l, r);
    if (!done) {
      const [i, j] = s.best;
      items.push({
        k: 'best',
        t: 'box',
        x: at(i),
        y: foot - level(i, j),
        w: at(j) - at(i),
        h: level(i, j),
        r: 4,
        tone: 'ghost',
      });
    }
    items.push({
      k: 'water',
      t: 'box',
      x: at(l),
      y: foot - pool,
      w: at(r) - at(l),
      h: pool,
      r: 3,
      tone: 'water',
    });
    a.forEach((x, i) => {
      const wall = i === l || i === r;
      items.push({
        k: 'w' + i,
        t: 'box',
        x: at(i) - w / 2,
        y: foot - x * unit,
        w,
        h: x * unit,
        r: 6,
        tone: wall ? (done ? 'ans' : 'now') : done || i < l || i > r ? 'out' : undefined,
      });
    });
    const tallest = Math.max(pool, ...a.slice(l + 1, r).map((x) => x * unit));
    items.push(
      line('floor', at(0) - gap / 2, foot, at(n - 1) + gap / 2, foot, { w: 2 }),
      text('area', (at(l) + at(r)) / 2, Math.max(16, foot - tallest - 22), (r - l) * Math.min(a[l], a[r]), {
        fs: 26,
        bold: 1,
        hue: 'blue',
      }),
    );
    items.push(
      pin('l', at(l), foot + 10, 'left', { hue: 'now' }),
      pin('r', at(r), foot + 10, 'right', { hue: 'now' }),
    );
    return items;
  },
});

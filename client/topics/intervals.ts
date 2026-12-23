import { line, range, rnd, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { iv: number[][] };
type Step = { line: number; at: number; merged: number[][] };

const byStart = (iv: number[][]) => [...iv].sort((a, b) => a[0] - b[0]);

export default defineTopic<Input, Step>({
  title: 'Merge Intervals',
  leetcode: 56,
  goal: 'Join ranges that overlap',
  time: 'O(n log n)',
  space: 'O(n)',
  code: `def merge(intervals):
    intervals.sort()
    out = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out`,
  first: {
    iv: [
      [8, 11],
      [1, 4],
      [15, 18],
      [3, 6],
      [10, 13],
      [17, 21],
      [5, 7],
    ],
  },
  thumb: {
    iv: [
      [1, 5],
      [3, 8],
      [10, 13],
    ],
  },
  preview: 0.6,
  random: () => ({
    iv: range(6).map(() => {
      const a = rnd(16);
      return [a, a + 2 + rnd(4)];
    }),
  }),

  caption: (s) =>
    ({ 3: 'Sort by start', 6: 'Overlaps, so join', 8: 'A gap, so start a new one' })[s.line] ??
    'Nothing overlaps now',

  run({ iv }) {
    const sorted = byStart(iv),
      merged = [[...sorted[0]]],
      steps: Step[] = [];
    const push = (line: number, at: number) => steps.push({ line, at, merged: merged.map((x) => [...x]) });

    push(3, 0);
    sorted.slice(1).forEach(([start, end], i) => {
      const last = merged[merged.length - 1],
        overlaps = start <= last[1];
      if (overlaps) last[1] = Math.max(last[1], end);
      else merged.push([start, end]);
      push(overlaps ? 6 : 8, i + 1);
    });
    push(9, sorted.length);
    return { steps, answer: merged };
  },

  draw(v, s, run, W, H) {
    const sorted = byStart(v.iv),
      n = sorted.length,
      max = Math.max(...sorted.map((x) => x[1])),
      unit = (W - 60) / max,
      X = (t: number) => 30 + t * unit,
      h = Math.min(38, (H - 130) / n - 6),
      base = H - 74,
      done = s.at === n,
      items: Item[] = [];
    const size = (x: number, y: number, most: number) => Math.min(most, ((y - x) * unit) / 3.4);
    range(max + 1)
      .filter((t) => t % (W < 600 ? 5 : 3) === 0)
      .forEach((t) =>
        items.push(
          line('g' + t, X(t), 8, X(t), base + 36, { w: 1, hue: 'grid' }),
          text('gt' + t, X(t), base + 54, t, { fs: 13, dim: 1 }),
        ),
      );
    sorted.forEach(([x, y], i) =>
      items.push({
        k: `i${x}-${y}-${i}`,
        t: 'box',
        x: X(x),
        y: 14 + i * (h + 6),
        w: (y - x) * unit,
        h,
        r: 8,
        label: `${x}–${y}`,
        fs: size(x, y, Math.min(15, h * 0.5)),
        tone: i === s.at ? 'now' : i < s.at ? 'out' : undefined,
      }),
    );
    s.merged.forEach(([x, y], i) =>
      items.push({
        k: 'm' + i,
        t: 'box',
        x: X(x),
        y: base - 8,
        w: (y - x) * unit,
        h: 38,
        r: 10,
        label: `${x}–${y}`,
        fs: size(x, y, 16),
        tone: done ? 'ans' : i === s.merged.length - 1 ? 'on' : 'done',
      }),
    );
    return items;
  },
});

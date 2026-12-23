import { box, fit, pin, range, rnd, row, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { s: string };
type Step = { line: number; left: number; right: number; best: number; repeat?: boolean; done?: boolean };

export default defineTopic<Input, Step>({
  title: 'Longest Substring Without Repeating Characters',
  leetcode: 3,
  goal: 'Longest stretch with no repeats',
  time: 'O(n)',
  space: 'O(n)',
  fields: { s: 'str' },
  code: `def longest_unique(s):
    window = set()
    left = best = 0
    for right, ch in enumerate(s):
        while ch in window:
            window.remove(s[left])
            left += 1
        window.add(ch)
        best = max(best, right - left + 1)
    return best`,
  first: { s: 'abcabdefbg' },
  thumb: { s: 'abcabd' },
  preview: 0.62,
  random: () => ({
    s: range(10)
      .map(() => 'abcdefg'[rnd(7)])
      .join(''),
  }),

  caption: (s, v) =>
    s.done
      ? 'Longest stretch found'
      : s.repeat
        ? `${v.s[s.right]} repeats, so shrink from the left`
        : 'New letter, so grow',

  run({ s }) {
    const steps: Step[] = [],
      window = new Set<string>();
    let left = 0,
      best = 0,
      start = 0;

    for (let right = 0; right < s.length; right++) {
      while (window.has(s[right])) {
        window.delete(s[left++]);
        steps.push({ line: 6, left, right, best, repeat: true });
      }
      window.add(s[right]);
      const longer = right - left + 1 > best;
      if (longer) {
        best = right - left + 1;
        start = left;
      }
      steps.push({ line: longer ? 9 : 8, left, right, best });
    }

    steps.push({ line: 10, left: start, right: start + best - 1, best, done: true });
    return { steps, answer: best };
  },

  draw(v, s, run, W, H) {
    const n = v.s.length,
      { c, at, gap } = row(n, W),
      y = H * 0.38,
      items: Item[] = [],
      { left, right, done } = s,
      last = s.repeat ? right - 1 : right;
    const twin = s.repeat ? [...v.s].findIndex((x, i) => i >= left && i < right && x === v.s[right]) : -1;
    if (last >= left)
      items.push({
        k: 'frame',
        t: 'box',
        x: at(left) - c / 2 - 9,
        y: y - c / 2 - 9,
        w: (last - left) * (c + gap) + c + 18,
        h: c + 18,
        r: 16,
        tone: done ? 'frame-ans' : 'frame',
      });
    [...v.s].forEach((ch, i) => {
      const inside = i >= left && i <= last;
      items.push(
        box('c' + i, at(i), y, c, c, {
          label: ch,
          fs: fit(c),
          tone: done
            ? inside
              ? 'ans'
              : 'out'
            : i === twin || (s.repeat && i === right)
              ? 'bad'
              : inside
                ? 'on'
                : i < left
                  ? 'out'
                  : undefined,
        }),
      );
    });
    if (!done)
      items.push(
        pin('L', at(left), y + c / 2 + 16, 'left'),
        pin('R', at(right), y + c / 2 + 16 + (left === right ? 40 : 0), 'right', { hue: 'now' }),
      );

    const w = Math.min(26, (W - 120) / n),
      by = H * 0.84;
    items.push(text('bt', W / 2 - (s.best * (w + 4)) / 2 - 12, by, 'best', { anchor: 'end', dim: 1 }));
    range(s.best).forEach((i) =>
      items.push(box('b' + i, W / 2 + (i - (s.best - 1) / 2) * (w + 4), by, w, w * 0.7, { tone: 'ans' })),
    );
    return items;
  },
});

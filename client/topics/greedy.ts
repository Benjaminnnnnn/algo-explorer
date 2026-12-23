import { arc, box, fit, pin, range, rnd, row, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { nums: number[] };
type Step = { line: number; i: number; reach: number; more?: boolean; stuck?: boolean; end?: boolean };

export default defineTopic<Input, Step>({
  title: 'Jump Game',
  leetcode: 55,
  goal: 'Each number is your longest jump. Can you finish?',
  time: 'O(n)',
  space: 'O(1)',
  fields: { nums: 'jumps' },
  code: `def can_jump(nums):
    reach = 0
    for i, n in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + n)
    return True`,
  first: { nums: [2, 3, 1, 0, 3, 1, 0, 2] },
  preview: 0.15,
  random: () => ({ nums: range(8).map((i) => (i ? rnd(4) : 1 + rnd(3))) }),

  caption: (s) =>
    s.end
      ? 'The end is within reach'
      : s.stuck
        ? "Out of reach, so you can't finish"
        : s.more
          ? 'This reaches further'
          : 'No further than before',

  run({ nums: a }) {
    const steps: Step[] = [];
    let reach = 0;
    for (let i = 0; i < a.length; i++) {
      if (i > reach) {
        steps.push({ line: 5, i, reach, stuck: true });
        return { steps, answer: false };
      }
      const more = i + a[i] > reach;
      reach = Math.max(reach, i + a[i]);
      steps.push({ line: 6, i, reach, more });
    }
    steps.push({ line: 7, end: true, i: a.length - 1, reach });
    return { steps, answer: true };
  },

  draw(v, s, run, W, H) {
    const n = v.nums.length,
      { c, at, gap } = row(n, W),
      y = H * 0.6,
      items: Item[] = [],
      r = Math.min(n - 1, s.reach);
    items.push({
      k: 'frame',
      t: 'box',
      x: at(0) - c / 2 - 9,
      y: y - c / 2 - 9,
      w: r * (c + gap) + c + 18,
      h: c + 18,
      r: 16,
      tone: s.end ? 'frame-ans' : 'frame',
    });
    v.nums.forEach((x, i) =>
      items.push(
        box('c' + i, at(i), y, c, c, {
          label: x,
          fs: fit(c),
          tone: s.end
            ? i === n - 1
              ? 'ans'
              : 'on'
            : i === s.i
              ? s.stuck
                ? 'bad'
                : 'now'
              : i < s.i
                ? 'on'
                : undefined,
        }),
      ),
    );
    if (!s.stuck && !s.end)
      range(v.nums[s.i]).forEach((k) => {
        const to = s.i + k + 1;
        if (to < n)
          items.push(
            arc('a' + k, at(s.i), at(to), y - c / 2 - 14, 22 + 26 * (k + 1) * Math.min(1, H / 420), {
              tone: 'jump',
              label: ' ',
            }),
          );
      });
    items.push(pin('r', at(r), y + c / 2 + 18, 'reach'));
    if (r !== n - 1) items.push(pin('e', at(n - 1), y + c / 2 + 18, 'end', { hue: 'now' }));
    return items;
  },
});

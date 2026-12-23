import { box, fit, pin, range, rnd, row, some, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { nums: number[]; target: number };
type Step = { line: number; i?: number; match?: number };

export default defineTopic<Input, Step>({
  title: 'Two Sum',
  leetcode: 1,
  goal: 'Two numbers that add up to the target',
  time: 'O(n)',
  space: 'O(n)',
  fields: { nums: 'nums', target: 'num' },
  code: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        need = target - n
        if need in seen:
            return [seen[need], i]
        seen[n] = i`,
  first: { nums: [7, 3, 11, 5, 9, 2, 12], target: 13 },
  preview: 0.7,
  random: () => {
    const nums = some(7, 1, 12),
      i = 4 + rnd(3);
    return { nums, target: nums[i] + nums[rnd(i)] };
  },

  caption: (s, v) =>
    s.match !== undefined
      ? "It's in the map. Done"
      : s.i === undefined
        ? 'No pair works'
        : `Need ${v.target - v.nums[s.i]}. Not in the map, so save this one`,

  run({ nums, target }) {
    const seen = new Map<number, number>(),
      steps: Step[] = [];
    for (let i = 0; i < nums.length; i++) {
      const match = seen.get(target - nums[i]);
      if (match !== undefined) {
        steps.push({ line: 6, i, match });
        return { steps, answer: [match, i] };
      }
      seen.set(nums[i], i);
      steps.push({ line: 7, i });
    }
    steps.push({ line: 7 });
    return { steps, answer: null };
  },

  draw(v, s, run, W, H) {
    const a = v.nums,
      n = a.length,
      { c, at } = row(n, W),
      y = H * 0.3,
      { i, match } = s,
      hit = match !== undefined,
      saved = i === undefined ? n : hit ? i : i + 1,
      items: Item[] = [];
    a.forEach((x, k) =>
      items.push(
        box('c' + k, at(k), y, c, c, {
          label: x,
          fs: fit(c),
          tone: hit && (k === i || k === match) ? 'ans' : k === i ? 'now' : k < saved ? 'seen' : undefined,
        }),
      ),
    );
    items.push(
      text(
        'sum',
        W / 2,
        24,
        i === undefined ? `? + ? = ${v.target}` : `${a[i]} + ${v.target - a[i]} = ${v.target}`,
        { fs: 22, bold: 1 },
      ),
    );
    if (i !== undefined) items.push(pin('i', at(i), y + c / 2 + 12, 'now', { hue: 'now' }));

    const slot = row(n, W, 62, 10),
      my = H * 0.76,
      w = Math.min(W - 16, n * (slot.c + 10) + 24),
      x0 = W / 2 - w / 2;
    items.push(
      { k: 'map', t: 'box', x: x0, y: my - slot.c / 2 - 14, w, h: slot.c + 28, r: 16, tone: 'tray' },
      text('mt', x0 + 4, my - slot.c / 2 - 30, 'hash map', { anchor: 'start', dim: 1 }),
    );
    range(saved).forEach((k) =>
      items.push(
        box('m' + k, x0 + 17 + slot.c / 2 + k * (slot.c + 10), my, slot.c, slot.c, {
          label: a[k],
          fs: fit(slot.c),
          tone: k === match ? 'ans' : 'on',
          from: [at(k), y],
        }),
      ),
    );
    return items;
  },
});

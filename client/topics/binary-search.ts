import { box, fit, line, pin, rnd, row, some, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { nums: number[]; target: number };
type Step = { line: number; lo: number; hi: number; mid?: number; cut?: number; found?: boolean };

export default defineTopic<Input, Step>({
  title: 'Binary Search',
  leetcode: 704,
  goal: 'Find a number in a sorted list',
  time: 'O(log n)',
  space: 'O(1)',
  fields: { nums: 'sorted', target: 'num' },
  code: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if target < nums[mid]:
            hi = mid - 1
        else:
            lo = mid + 1
    return -1`,
  first: { nums: [2, 5, 9, 13, 17, 20, 24, 28, 31, 36, 42, 47, 53, 58, 64], target: 31 },
  thumb: { nums: [2, 5, 9, 13, 20, 28, 31], target: 20 },
  preview: 0.5,
  random: () => {
    const nums = some(9 + rnd(7), 1, 99).sort((a, b) => a - b);
    return { nums, target: nums[rnd(nums.length)] };
  },

  caption: (s, v) =>
    s.found
      ? 'Found it'
      : s.lo > s.hi
        ? 'Not in the list'
        : s.cut !== undefined
          ? v.target < v.nums[s.cut]
            ? 'Too big, so drop the right half'
            : 'Too small, so drop the left half'
          : s.mid !== undefined
            ? 'Look in the middle'
            : 'Sorted, so we can skip a lot',

  run({ nums, target }) {
    let lo = 0,
      hi = nums.length - 1;
    const steps: Step[] = [{ line: 2, lo, hi }];

    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (nums[mid] === target) {
        steps.push({ line: 6, lo, hi, mid, found: true });
        return { steps, answer: mid };
      }
      steps.push({ line: 4, lo, hi, mid });
      const tooBig = target < nums[mid];
      if (tooBig) hi = mid - 1;
      else lo = mid + 1;
      if (lo <= hi) steps.push({ line: tooBig ? 8 : 10, lo, hi, cut: mid });
    }

    steps.push({ line: 11, lo, hi });
    return { steps, answer: -1 };
  },

  draw(v, s, run, W, H) {
    const { c, at } = row(v.nums.length, W),
      y = H * 0.56,
      items: Item[] = [],
      { lo, hi, mid, found } = s,
      looked = mid ?? s.cut;
    v.nums.forEach((x, i) => {
      const out = found ? i !== mid : i < lo || i > hi;
      items.push(
        box('c' + i, at(i), y + (out ? 14 : 0), c, c * 1.15, {
          label: x,
          fs: fit(c),
          o: out ? 0.5 : 1,
          tone: out ? 'out' : i === mid ? (found ? 'ans' : 'now') : 'on',
        }),
      );
    });
    const tx = looked === undefined ? W / 2 : at(looked);
    items.push(
      box('target', tx, y - c * 1.15 - 34, Math.max(56, c), 46, {
        label: v.target,
        fs: 22,
        r: 23,
        tone: found ? 'ans' : 'goal',
      }),
    );
    if (mid !== undefined)
      items.push(line('cmp', tx, y - c * 1.15 - 8, tx, y - c * 0.62, { hue: found ? 'ans' : 'now', w: 3 }));
    if (lo <= hi && !found)
      items.push(
        pin('lo', at(lo), y + c * 0.6 + 16, 'low'),
        pin('hi', at(hi), y + c * 0.6 + 16 + (lo === hi ? 40 : 0), 'high'),
      );
    return items;
  },
});

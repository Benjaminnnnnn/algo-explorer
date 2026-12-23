import { arc, box, fit, range, rnd, row, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { s: string };
type Step = { line: number; l: number; r: number; best: string; stop?: boolean; done?: boolean };

export default defineTopic<Input, Step>({
  title: 'Longest Palindromic Substring',
  leetcode: 5,
  goal: 'Longest part that reads the same both ways',
  time: 'O(n²)',
  space: 'O(1)',
  fields: { s: 'str' },
  code: `def longest_palindrome(s):
    best = ""
    for c in range(2 * len(s) - 1):
        l, r = c // 2, (c + 1) // 2
        while in_range(l, r) and s[l] == s[r]:
            l, r = l - 1, r + 1
        if r - l - 1 > len(best):
            best = s[l + 1:r]
    return best`,
  first: { s: 'dabcbae' },
  preview: 1,
  random: () => {
    const a = 'abcd';
    const h = range(2)
      .map(() => a[rnd(4)])
      .join('');
    return { s: a[rnd(4)] + h + a[rnd(4)] + [...h].reverse().join('') + a[rnd(4)] };
  },

  caption: (s) =>
    s.done
      ? 'The longest palindrome'
      : s.stop
        ? 'Different, so stop here'
        : s.l === s.r
          ? 'Try this centre'
          : 'Same on both sides, so grow',

  run({ s }) {
    const steps: Step[] = [];
    let best = '',
      start = 0;

    for (let centre = 0; centre < 2 * s.length - 1; centre++) {
      let l = centre >> 1,
        r = (centre + 1) >> 1;
      for (; l >= 0 && r < s.length; l--, r++) {
        if (s[l] !== s[r]) {
          steps.push({ line: 5, l, r, best, stop: true });
          break;
        }
        const longer = r - l + 1 > best.length;
        if (longer) {
          best = s.slice(l, r + 1);
          start = l;
        }
        steps.push({ line: longer ? 8 : 6, l, r, best });
      }
    }

    steps.push({ line: 9, l: start, r: start + best.length - 1, best, done: true });
    return { steps, answer: best };
  },

  draw(v, s, run, W, H) {
    const n = v.s.length,
      { c, at } = row(n, W, 76),
      y = H * 0.62,
      items: Item[] = [],
      { l, r, stop, done } = s,
      bend = Math.min(24, (y - c / 2 - 50) / n);
    [...v.s].forEach((ch, i) => {
      const inside = i >= l && i <= r;
      items.push(
        box('c' + i, at(i), y, c, c, {
          label: ch,
          fs: fit(c),
          tone: done
            ? inside
              ? 'ans'
              : 'out'
            : i === l || i === r
              ? stop
                ? 'bad'
                : 'now'
              : inside
                ? 'on'
                : undefined,
        }),
      );
    });
    for (let a = l, b = r; a < b; a++, b--)
      items.push(
        arc(`p${a}-${b}`, at(a), at(b), y - c / 2 - 8, 24 + (b - a) * bend, {
          tone: stop && a === l ? 'bad' : done ? 'ans' : 'blue',
        }),
      );
    items.push(
      text('best', W / 2, H - 34, [...s.best].join(' '), { fs: 22, bold: 1, hue: 'ans' }),
      text('bt', W / 2, H - 62, 'best', { dim: 1 }),
    );
    return items;
  },
});

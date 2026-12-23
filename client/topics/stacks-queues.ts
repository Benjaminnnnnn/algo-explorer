import { box, fit, pin, rnd, row, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { s: string };
type Step = {
  line: number;
  at: number;
  stack: number[];
  closed: number[];
  pair?: [number, number];
  bad?: boolean;
};

const OPENER: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const TONE: Record<string, string> = { '(': 'l0', ')': 'l0', '[': 'l1', ']': 'l1', '{': 'l2', '}': 'l2' };

export default defineTopic<Input, Step>({
  title: 'Valid Parentheses',
  leetcode: 20,
  goal: 'Does every bracket close?',
  time: 'O(n)',
  space: 'O(n)',
  fields: { s: 'brackets' },
  code: `def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch not in pairs:
            stack.append(ch)
        elif stack and stack[-1] == pairs[ch]:
            stack.pop()
        else:
            return False
    return not stack`,
  first: { s: '([]{()})' },
  preview: 0.5,
  random: () => {
    const mk = (n: number): string => {
      if (n <= 0) return '';
      const k = 1 + rnd(n),
        [a, b] = ['()', '[]', '{}'][rnd(3)];
      return a + mk(k - 1) + b + mk(n - k);
    };
    return { s: mk(4) };
  },

  caption: (s) =>
    ({ 3: 'Read left to right', 6: 'Opens, so push', 8: 'It matches the top. Pop', 10: 'Wrong match' })[
      s.line
    ] ?? (s.bad ? 'Something never closed' : "Stack is empty, so it's valid"),

  run({ s }) {
    const stack: number[] = [],
      closed: number[] = [],
      steps: Step[] = [];
    const push = (line: number, at: number, extra?: Partial<Step>) =>
      steps.push({ line, at, stack: [...stack], closed: [...closed], ...extra });

    push(3, -1);
    for (let i = 0; i < s.length; i++) {
      const top = stack[stack.length - 1];
      if (!OPENER[s[i]]) {
        stack.push(i);
        push(6, i);
      } else if (s[top] === OPENER[s[i]]) {
        stack.pop();
        closed.push(top, i);
        push(8, i, { pair: [top, i] });
      } else {
        push(10, i, { bad: true });
        return { steps, answer: false };
      }
    }
    push(11, s.length, { bad: stack.length > 0 });
    return { steps, answer: !stack.length };
  },

  draw(v, s, run, W, H) {
    const n = v.s.length,
      { c, at } = row(n, W, 58),
      y = 44,
      items: Item[] = [],
      done = s.line === 11,
      deepest = Math.max(3, ...run.steps.map((x) => x.stack.length)),
      h = Math.min(50, (H - 190) / deepest),
      w = 150,
      foot = H - 28,
      top = foot - deepest * (h + 6) - 16;
    const level = (j: number) => foot - 10 - h / 2 - j * (h + 6),
      tile = (k: string, i: number, x: number, ty: number, tw: number, o: Partial<Item> = {}) =>
        items.push(
          box(k, x, ty, tw, h, {
            label: v.s[i],
            fs: Math.min(24, h * 0.55),
            tone: TONE[v.s[i]],
            from: [at(i), y],
            ...o,
          }),
        );
    [...v.s].forEach((ch, i) =>
      items.push(
        box('c' + i, at(i), y, c, c, {
          label: ch,
          fs: fit(c) * 1.15,
          tone: TONE[ch],
          o: done || s.closed.includes(i) ? 0.35 : 1,
        }),
      ),
    );
    if (s.at >= 0 && s.at < n) items.push(pin('at', at(s.at), y + c / 2 + 10, '', { hue: 'now' }));
    items.push({
      k: 'cup',
      t: 'cup',
      x: W / 2 - w / 2 - 12,
      y: top,
      w: w + 24,
      h: foot - top,
      tone: done && !s.bad ? 'ans' : undefined,
    });
    s.stack.forEach((i, j) => tile('k' + i, i, W / 2, level(j), w));
    if (s.pair) {
      const side = W < 520 ? 0 : 150;
      tile('k' + s.pair[0], s.pair[0], W / 2 + side, level(s.stack.length), 62);
      tile('j' + s.pair[1], s.pair[1], W / 2 + side + 66, level(s.stack.length), 62);
    }
    if (s.line === 10) tile('j' + s.at, s.at, W / 2 + 130, top + 30, 62, { tone: 'bad' });
    if (done && !s.bad)
      items.push(text('ok', W / 2, (top + foot) / 2, 'empty', { fs: 20, hue: 'ans', bold: 1 }));
    return items;
  },
});

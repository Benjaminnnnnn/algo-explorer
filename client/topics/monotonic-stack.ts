import { arc, box, fill, line, range, rnd, text } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { temps: number[] };
type Step = { line: number; i: number; j?: number; st: number[]; wait: (number | null)[] };

export default defineTopic<Input, Step>({
  title: 'Daily Temperatures',
  leetcode: 739,
  goal: "How many days until it's warmer?",
  time: 'O(n)',
  space: 'O(n)',
  fields: { temps: 'temps' },
  code: `def daily_temperatures(temps):
    wait = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            wait[j] = i - j
        stack.append(i)
    return wait`,
  first: { temps: [73, 74, 71, 69, 72, 76, 70, 68, 75] },
  preview: 0.68,
  random: () => ({ temps: range(9).map(() => 60 + rnd(20)) }),

  caption: (s) =>
    s.line === 9
      ? 'Every wait is known'
      : s.j !== undefined
        ? `Warmer. That day waited ${s.wait[s.j]} ${s.wait[s.j] === 1 ? 'day' : 'days'}`
        : 'Nothing warmer yet, so it waits',

  run({ temps: a }) {
    const st: number[] = [],
      wait: (number | null)[] = fill<number | null>(a.length, null),
      steps: Step[] = [];
    a.forEach((x, i) => {
      while (st.length && a[st.at(-1)!] < x) {
        const j = st.pop()!;
        wait[j] = i - j;
        steps.push({ line: 7, i, j, st: [...st], wait: [...wait] });
      }
      st.push(i);
      steps.push({ line: 8, i, st: [...st], wait: [...wait] });
    });
    steps.push({ line: 9, i: a.length, st: [], wait: wait.map((x) => x ?? 0) });
    return { steps, answer: wait.map((x) => x ?? 0) };
  },

  draw(v, s, run, W, H) {
    const a = v.temps,
      n = a.length,
      u = Math.min(80, (W - 16) / n),
      at = (i: number) => W / 2 + (i - (n - 1) / 2) * u,
      foot = H - 62,
      lo = Math.min(...a),
      hi = Math.max(...a),
      h = (x: number) => 34 + ((x - lo) / (hi - lo || 1)) * (foot - 150),
      w = Math.min(54, u - 6),
      items = [line('floor', at(0) - u / 2, foot, at(n - 1) + u / 2, foot, { w: 2 })];
    a.forEach((x, i) => {
      items.push(
        {
          k: 'b' + i,
          t: 'box',
          x: at(i) - w / 2,
          y: foot - h(x),
          w,
          h: h(x),
          r: 7,
          tone:
            s.line === 9
              ? undefined
              : i === s.i
                ? 'now'
                : i === s.j
                  ? 'done'
                  : s.st.includes(i)
                    ? 'on'
                    : i < s.i
                      ? 'out'
                      : undefined,
        },
        text('t' + i, at(i), foot - 17, x, {
          fs: Math.min(17, w * 0.46),
          bold: 1,
          bare: 1,
          hue: i === s.i ? 'onnow' : undefined,
        }),
      );
      if (s.wait[i] !== null)
        items.push(
          box('w' + i, at(i), foot + 27, Math.min(44, w), 32, {
            label: s.wait[i],
            fs: 16,
            tone: i === s.j ? 'ans' : s.line === 9 ? (s.wait[i] ? 'ans' : 'out') : 'done',
          }),
        );
    });
    if (s.j !== undefined)
      items.push(
        arc('a', at(s.j), at(s.i), foot - h(a[s.i]) - 8, 22 + 6 * (s.i - s.j), {
          tone: 'ans',
          label: '+' + (s.i - s.j),
        }),
      );
    return items;
  },
});

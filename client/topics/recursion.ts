import { box, line, range, rnd, text, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { n: number };
type Step = {
  line: number;
  now: number;
  made: number;
  val: Record<number, number>;
  stack: number[];
  back?: boolean;
};

export default defineTopic<Input, Step, { nodes: { k: number; up: number; d: number }[] }>({
  title: 'Fibonacci Number',
  leetcode: 509,
  goal: 'Solve it with smaller copies of itself',
  time: 'O(2ⁿ)',
  space: 'O(n)',
  code: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`,
  first: { n: 5 },
  thumb: { n: 4 },
  preview: 0.6,
  random: () => ({ n: 3 + rnd(3) }),

  caption: (s, v, run) => {
    const k = run.nodes[s.now].k;
    return s.back
      ? s.now
        ? 'Both answers are back, so add them'
        : `Done. fib(${k}) is ${run.answer}`
      : k < 2
        ? `fib(${k}) is just ${k}`
        : `Ask for fib(${k - 1}), then fib(${k - 2})`;
  },

  run({ n }) {
    const N: { k: number; up: number; d: number }[] = [],
      steps: Step[] = [],
      val: Record<number, number> = {},
      stack: number[] = [];
    const go = (k: number, up: number, d: number): number => {
      const id = N.length;
      N.push({ k, up, d });
      stack.push(id);
      if (k < 2) val[id] = k;
      steps.push({ line: k < 2 ? 3 : 4, now: id, made: N.length, val: { ...val }, stack: [...stack] });
      if (k > 1) {
        val[id] = go(k - 1, id, d + 1) + go(k - 2, id, d + 1);
        steps.push({ line: 4, back: true, now: id, made: N.length, val: { ...val }, stack: [...stack] });
      }
      stack.pop();
      return val[id];
    };
    const answer = go(n, -1, 0);
    return { steps, answer, nodes: N };
  },

  draw(v, s, run, W, H) {
    const N = run.nodes,
      items: Item[] = [],
      side = W > 640 ? 170 : 0,
      X: number[] = [],
      kids = (i: number) => range(N.length).filter((j) => N[j].up === i),
      D = Math.max(...N.map((n) => n.d));
    let leaf = 0;
    (function put(i: number) {
      const c = kids(i);
      c.forEach(put);
      X[i] = c.length ? (X[c[0]] + X[c[1]]) / 2 : leaf++;
    })(0);
    const u = (W - side - 12) / leaf,
      w = Math.min(62, u - 6),
      at = (i: number): Point => [6 + (X[i] + 0.5) * u, 28 + (N[i].d * (H - 56)) / D];
    range(s.made).forEach((i) => {
      const [x, y] = at(i),
        done = s.val[i] !== undefined;
      if (i) {
        const [a, b] = at(N[i].up);
        items.push(line('e' + i, a, b, x, y, { hue: s.stack.includes(i) ? 'now' : undefined }));
      }
      items.push(
        box('n' + i, x, y, w, 40, {
          label: done ? s.val[i] : `f(${N[i].k})`,
          fs: done ? 20 : Math.min(16, w * 0.36),
          r: 12,
          tone: i === s.now ? (s.back && !i ? 'ans' : 'now') : done ? 'done' : 'on',
          from: i ? at(N[i].up) : undefined,
        }),
      );
    });
    if (side) {
      const x = W - 84,
        foot = H - 14,
        h = 38;
      items.push(text('ct', x, foot - (v.n + 0.4) * (h + 5) - 24, 'call stack', { dim: 1 }), {
        k: 'cup',
        t: 'cup',
        x: x - 68,
        y: foot - v.n * (h + 5) - 18,
        w: 136,
        h: v.n * (h + 5) + 18,
      });
      s.stack.forEach((i, j) =>
        items.push(
          box('s' + i, x, foot - 9 - h / 2 - j * (h + 5), 112, h, {
            label: `fib(${N[i].k})`,
            fs: 16,
            tone: i === s.now ? 'now' : 'on',
            from: at(i),
          }),
        ),
      );
    }
    return items;
  },
});

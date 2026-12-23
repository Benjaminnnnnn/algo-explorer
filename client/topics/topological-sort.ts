import { box, dot, fill, link, range, rnd, text, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { n: number; pre: number[][] };
type Step = { line: number; done: number[]; ready: number[]; now?: number; finished?: boolean };

const COURSES = ['Math', 'Code', 'Stats', 'Data', 'Web', 'ML', 'Apps', 'AI', 'Cloud'];
const SPOTS: Point[] = [
  [0.08, 0.24],
  [0.08, 0.68],
  [0.36, 0.13],
  [0.36, 0.46],
  [0.36, 0.8],
  [0.64, 0.24],
  [0.64, 0.68],
  [0.92, 0.24],
  [0.92, 0.68],
];
const LINKS = [
  [0, 2],
  [0, 3],
  [1, 3],
  [1, 4],
  [2, 5],
  [3, 5],
  [3, 6],
  [4, 6],
  [5, 7],
  [6, 7],
  [6, 8],
];

export default defineTopic<Input, Step>({
  title: 'Course Schedule',
  leetcode: 207,
  goal: 'Can every course be taken?',
  time: 'O(V + E)',
  space: 'O(V + E)',
  code: `def can_finish(n, prerequisites):
    needs, unlocks = build(prerequisites)
    ready = deque(courses_with_no_needs)
    done = 0
    while ready:
        c = ready.popleft()
        done += 1
        for nxt in unlocks[c]:
            needs[nxt] -= 1
            if needs[nxt] == 0:
                ready.append(nxt)
    return done == n`,
  first: { n: 9, pre: LINKS },
  preview: 0.5,
  random: () => {
    const pre = [...LINKS, [0, 4], [4, 5], [5, 8]].filter(() => rnd(4));
    return { n: 9, pre: pre.length > 5 ? pre : LINKS };
  },

  caption: (s, v) =>
    s.finished
      ? s.done.length === v.n
        ? 'Yes, all of them'
        : 'No, these wait on each other'
      : s.now === undefined
        ? "Numbers show what's still needed"
        : 'Take it, and unlock what follows',

  run({ n, pre }) {
    const needs = fill(n),
      done: number[] = [];
    pre.forEach(([, b]) => needs[b]++);
    const ready = range(n).filter((i) => !needs[i]),
      steps: Step[] = [{ line: 3, done: [], ready: [...ready] }];

    while (ready.length) {
      const now = ready.shift()!;
      done.push(now);
      for (const [a, b] of pre) if (a === now && --needs[b] === 0) ready.push(b);
      steps.push({ line: 7, done: [...done], ready: [...ready], now });
    }

    steps.push({ line: 12, done: [...done], ready: [], finished: true });
    return { steps, answer: done.length === n };
  },

  draw(v, s, run, W, H) {
    const spots = SPOTS.map(([x, y]): Point => [30 + x * (W - 60), 6 + y * (H - 76)]),
      z = Math.min(29, W / 17, H / 13),
      items: Item[] = [],
      taken = (i: number) => s.done.includes(i),
      all = s.done.length === v.n;
    v.pre.forEach(([a, b], k) =>
      items.push(
        link('e' + k, spots[a], spots[b], z + 2, z + 6, {
          arrow: 1,
          w: a === s.now ? 4 : 2,
          hue: a === s.now ? 'now' : taken(a) ? 'done' : undefined,
        }),
      ),
    );
    spots.forEach(([x, y], i) => {
      const needs = v.pre.filter(([a, b]) => b === i && !taken(a)).length;
      items.push(
        dot('n' + i, x, y, z, {
          label: taken(i) ? '✓' : needs,
          fs: 20,
          solid: 1,
          tone:
            i === s.now
              ? 'now'
              : taken(i)
                ? s.finished && all
                  ? 'ans'
                  : 'done'
                : s.ready.includes(i)
                  ? 'on'
                  : undefined,
        }),
        text('t' + i, x, y + z + 15, COURSES[i], { fs: 14 }),
      );
    });
    const y = H - 24,
      w = Math.min(76, (W - 96) / Math.max(4, s.ready.length) - 6);
    items.push(text('qt', 24, y, 'ready', { anchor: 'start', dim: 1 }));
    s.ready.forEach((i, j) =>
      items.push(
        box('r' + i, 82 + w / 2 + j * (w + 6), y, w, 32, {
          label: COURSES[i],
          fs: 14,
          tone: 'on',
          from: spots[i],
        }),
      ),
    );
    return items;
  },
});

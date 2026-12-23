import { fill, box, dot, line, range, rnd, text, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { w: number[] };
type Step = {
  line: number;
  D: number[];
  done: number[];
  better: number[];
  look?: number[];
  u?: number;
  end?: boolean;
};

const LINKS = [
  [0, 1],
  [0, 2],
  [2, 1],
  [1, 3],
  [2, 4],
  [1, 4],
  [4, 3],
  [3, 5],
  [4, 5],
];
const NAMES = 'ABCDEF';

export default defineTopic<Input, Step>({
  title: 'Network Delay Time',
  leetcode: 743,
  goal: 'How long until a signal reaches everyone?',
  time: 'O(E log V)',
  space: 'O(V + E)',
  code: `def network_delay(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    done = set()
    while heap:
        d, u = heappop(heap)
        if u in done:
            continue
        done.add(u)
        for v, w in graph[u]:
            if d + w < dist.get(v, inf):
                dist[v] = d + w
                heappush(heap, (d + w, v))
    if len(done) < len(graph):
        return -1
    return max(dist.values())`,
  first: { w: [4, 1, 2, 5, 7, 3, 1, 2, 4] },
  preview: 0.45,
  random: () => ({ w: LINKS.map(() => 1 + rnd(9)) }),

  caption: (s, v, run) =>
    s.end
      ? `The last one hears it after ${run.answer}`
      : s.u === undefined
        ? 'Start at A. The rest are unknown'
        : !s.look
          ? `${NAMES[s.u]} is the closest left, so ${s.D[s.u]} is final`
          : s.better.length
            ? `Shorter through ${NAMES[s.u]}, so update`
            : `Going through ${NAMES[s.u]} isn't shorter`,

  run({ w }) {
    const dist = [0, ...fill(5, Infinity)],
      done: number[] = [],
      steps: Step[] = [];
    const push = (step: Partial<Step> & { line: number }) =>
      steps.push({ D: [...dist], done: [...done], better: [], ...step });

    push({ line: 3 });
    while (done.length < 6) {
      const u = range(6)
        .filter((i) => !done.includes(i))
        .reduce((a, b) => (dist[b] < dist[a] ? b : a));
      done.push(u);
      push({ line: 9, u });

      const look = range(LINKS.length).filter((k) => LINKS[k][0] === u && !done.includes(LINKS[k][1]));
      const better = look.filter((k) => dist[u] + w[k] < dist[LINKS[k][1]]);
      for (const k of better) dist[LINKS[k][1]] = dist[u] + w[k];
      if (look.length) push({ line: better.length ? 12 : 11, u, look, better });
    }
    push({ line: 16, end: true });
    return { steps, answer: Math.max(...dist) };
  },

  draw(v, s, run, W, H) {
    const P = [
        [0.07, 0.5],
        [0.32, 0.17],
        [0.32, 0.83],
        [0.66, 0.17],
        [0.66, 0.83],
        [0.93, 0.5],
      ].map(([x, y]): Point => [W / 2 + (x - 0.5) * Math.min(W - 16, 820), 12 + y * (H - 74)]),
      z = Math.min(31, W / 14),
      items: Item[] = [];
    LINKS.forEach(([a, b], k) => {
      const p = P[a],
        q = P[b],
        d = Math.hypot(q[0] - p[0], q[1] - p[1]),
        x = (q[0] - p[0]) / d,
        y = (q[1] - p[1]) / d,
        look = s.look?.includes(k),
        win = s.better.includes(k);
      items.push(
        line('e' + k, p[0] + x * (z + 2), p[1] + y * (z + 2), q[0] - x * (z + 6), q[1] - y * (z + 6), {
          arrow: 1,
          w: win ? 5 : look ? 3 : 2,
          hue: look ? 'now' : undefined,
        }),
        text('w' + k, p[0] + x * d * 0.45, p[1] + y * d * 0.45, v.w[k], {
          fs: 17,
          bold: 1,
          hue: win ? 'now' : undefined,
        }),
      );
    });
    P.forEach(([x, y], i) => {
      items.push(
        dot('n' + i, x, y, z, {
          label: s.D[i] === Infinity ? '∞' : s.D[i],
          fs: 21,
          solid: 1,
          tone: s.end
            ? s.D[i] === run.answer
              ? 'ans'
              : 'done'
            : i === s.u
              ? 'now'
              : s.done.includes(i)
                ? 'done'
                : s.D[i] < Infinity
                  ? 'on'
                  : undefined,
        }),
        text('t' + i, x, i === 2 || i === 4 ? y + z + 15 : y - z - 14, NAMES[i], { fs: 15 }),
      );
    });
    const wait = range(6)
        .filter((i) => !s.done.includes(i) && s.D[i] < Infinity)
        .sort((a, b) => s.D[a] - s.D[b]),
      y = H - 20;
    items.push(text('qt', 12, y, 'closest first', { dim: 1, anchor: 'start' }));
    wait.forEach((i, j) =>
      items.push(
        box('q' + i, 146 + j * 66, y, 58, 32, {
          label: `${NAMES[i]} ${s.D[i]}`,
          fs: 15,
          tone: 'on',
          from: P[i],
        }),
      ),
    );
    return items;
  },
});

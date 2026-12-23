import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TOPIC_LIST } from '../client/lib/curriculum.ts';
import { range } from '../client/lib/draw.ts';
import type { Topic } from '../client/lib/topic.ts';
import { TOPICS, type TopicId } from '../client/topics/index.ts';

const rnd = (n: number) => Math.floor(Math.random() * n);
const some = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i));
const SCREENS = [
  [860, 520],
  [336, 380],
  [420, 270],
];

/** Runs a topic and checks that every step points at a real line, has a caption and can be drawn. */
const play = (topic: Topic, input: any) => {
  const run = topic.run(input),
    lines = topic.code.split('\n').length;
  for (const step of run.steps) {
    assert.ok(step.line >= 1 && step.line <= lines, `${topic.title}: line ${step.line}`);
    const caption = topic.caption(step, input, run);
    assert.ok(caption && !/undefined|null|NaN|Infinity/.test(caption), `${topic.title}: "${caption}"`);
    for (const [w, h] of SCREENS) {
      const items = topic.draw(input, step, run, w, h);
      assert.equal(
        new Set(items.map((i) => i.k)).size,
        items.length,
        `${topic.title}: two items share a key`,
      );
      for (const item of items)
        for (const v of Object.values(item))
          assert.ok(typeof v !== 'number' || Number.isFinite(v), `${topic.title}: ${JSON.stringify(item)}`);
    }
  }
  return run.answer;
};

test('every topic has a lesson for its first problem', () => {
  assert.equal(TOPIC_LIST.length, Object.keys(TOPICS).length);
  for (const { id, problems } of TOPIC_LIST) assert.equal(TOPICS[id].leetcode, problems[0].number, id);
  const numbers = TOPIC_LIST.flatMap((t) => t.problems.map((p) => p.number));
  assert.equal(new Set(numbers).size, numbers.length, 'a problem is listed twice');
});

for (const { id, name } of TOPIC_LIST) {
  test(`${name}: every step can be drawn`, () => {
    const topic: Topic = TOPICS[id];
    for (const input of [topic.first, topic.thumb, ...some(40, () => topic.random())])
      if (input) play(topic, input);
  });
}

/** Answers from the simplest possible method, compared with the lesson's own. */
const BRUTE: Record<TopicId, [make: () => any, solve: (input: any) => unknown]> = {
  recursion: [() => ({ n: 2 + rnd(5) }), ({ n }) => [0, 1, 1, 2, 3, 5, 8][n]],
  sorting: [() => ({ nums: some(8, () => rnd(9)) }), ({ nums }) => [...nums].sort((a, b) => a - b)],
  'arrays-hashing': [
    () => ({ nums: some(6, () => 1 + rnd(9)), target: 2 + rnd(17) }),
    ({ nums, target }) => {
      for (let j = 1; j < nums.length; j++)
        for (let i = j - 1; i >= 0; i--) if (nums[i] + nums[j] === target) return [i, j];
      return null;
    },
  ],
  strings: [
    () => ({ s: some(1 + rnd(8), () => 'abc'[rnd(3)]).join('') }),
    ({ s }) =>
      Math.max(
        ...range(s.length).flatMap((i) =>
          range(s.length - i)
            .map((n) => s.slice(i, i + n + 1))
            .filter((x) => x === [...x].reverse().join(''))
            .map((x) => x.length),
        ),
      ),
  ],
  'two-pointers': [
    () => ({ heights: some(2 + rnd(9), () => 1 + rnd(20)) }),
    ({ heights: h }) =>
      Math.max(
        ...h.flatMap((a: number, i: number) =>
          h.slice(i + 1).map((b: number, j: number) => (j + 1) * Math.min(a, b)),
        ),
      ),
  ],
  'sliding-window': [
    () => ({ s: some(1 + rnd(9), () => 'abcde'[rnd(5)]).join('') }),
    ({ s }) =>
      Math.max(
        ...range(s.length).flatMap((i) =>
          range(s.length - i + 1).filter((n) => new Set(s.slice(i, i + n)).size === n),
        ),
      ),
  ],
  'prefix-sums': [
    () => TOPICS['prefix-sums'].random(),
    ({ nums, i, j }) => nums.slice(i, j + 1).reduce((a: number, b: number) => a + b),
  ],
  'binary-search': [
    () => ({ nums: [...new Set(some(12, () => rnd(40)))].sort((a, b) => a - b), target: rnd(40) }),
    ({ nums, target }) => nums.indexOf(target),
  ],
  intervals: [
    () => ({
      iv: some(1 + rnd(6), () => {
        const a = rnd(15);
        return [a, a + 1 + rnd(5)];
      }),
    }),
    ({ iv }) => {
      const out = iv.map((x: number[]) => [...x]);
      for (let i = 0; i < out.length; i++)
        for (let j = 0; j < out.length; j++)
          if (i !== j && out[i][0] <= out[j][1] && out[j][0] <= out[i][1]) {
            out[i] = [Math.min(out[i][0], out[j][0]), Math.max(out[i][1], out[j][1])];
            out.splice(j, 1);
            i = -1;
            break;
          }
      return out.sort((a: number[], b: number[]) => a[0] - b[0]);
    },
  ],
  'linked-lists': [
    () => ({ lists: some(3, () => some(1 + rnd(4), () => rnd(15)).sort((a, b) => a - b)) }),
    ({ lists }) => lists.flat().sort((a: number, b: number) => a - b),
  ],
  'fast-slow': [
    () => {
      const n = 1 + rnd(12);
      return { n, back: rnd(2) ? rnd(n) : -1 };
    },
    ({ back }) => back >= 0,
  ],
  'stacks-queues': [
    () => ({ s: some(1 + rnd(8), () => '()[]{}'[rnd(6)]).join('') }),
    ({ s }) => {
      for (let i = 0; i < 8; i++) s = s.replace(/\(\)|\[\]|\{\}/g, '');
      return !s;
    },
  ],
  'monotonic-stack': [
    () => ({ temps: some(2 + rnd(9), () => 1 + rnd(20)) }),
    ({ temps }) =>
      temps.map((x: number, i: number) => {
        const k = temps.findIndex((y: number, j: number) => j > i && y > x);
        return k < 0 ? 0 : k - i;
      }),
  ],
  trees: [
    () => ({ t: some(15, () => rnd(50)) }),
    ({ t }) => {
      const read = (i: number): number[] =>
        i < t.length ? [...read(2 * i + 1), t[i], ...read(2 * i + 2)] : [];
      return read(0).reverse();
    },
  ],
  tries: [() => TOPICS.tries.random(), ({ words }) => words],
  heaps: [
    () => ({
      nums: range(20)
        .sort(() => rnd(3) - 1)
        .slice(0, 6 + rnd(4)),
      k: 1 + rnd(6),
    }),
    ({ nums, k }) => [...nums].sort((a, b) => b - a)[k - 1],
  ],
  'dfs-bfs': [
    () => ({ rows: 3, cols: 4, grid: some(12, () => '01112'[rnd(5)]).join('') }),
    ({ rows, cols, grid }) => {
      let g = [...grid],
        t = 0;
      for (;;) {
        const next = g.map((c, i) =>
          c === '1' &&
          [i % cols && g[i - 1], (i + 1) % cols && g[i + 1], g[i - cols], g[i + cols]].includes('2')
            ? '2'
            : c,
        );
        if (next.join() === g.join()) break;
        g = next;
        t++;
      }
      assert.equal(g.length, rows * cols);
      return g.includes('1') ? -1 : t;
    },
  ],
  'topological-sort': [
    () => ({ n: 9, pre: some(9, () => [rnd(9), rnd(9)]).filter(([a, b]) => a !== b) }),
    ({ n, pre }) => {
      let left = range(n);
      for (;;) {
        const next = left.filter((i) => pre.some(([a, b]: number[]) => b === i && left.includes(a)));
        if (next.length === left.length) return !left.length;
        left = next;
      }
    },
  ],
  'union-find': [
    () => TOPICS['union-find'].random(),
    ({ n, edges }) => {
      const group = range(n);
      for (const [a, b] of edges) {
        if (group[a] === group[b]) return [a, b];
        const old = group[a];
        group.forEach((g, i) => {
          if (g === old) group[i] = group[b];
        });
      }
      return null;
    },
  ],
  'shortest-paths': [
    () => TOPICS['shortest-paths'].random(),
    ({ w }) => {
      const links = [
          [0, 1],
          [0, 2],
          [2, 1],
          [1, 3],
          [2, 4],
          [1, 4],
          [4, 3],
          [3, 5],
          [4, 5],
        ],
        d = [0, ...Array(5).fill(1e9)];
      range(6).forEach(() =>
        links.forEach(([a, b], k) => {
          d[b] = Math.min(d[b], d[a] + w[k]);
        }),
      );
      return Math.max(...d);
    },
  ],
  backtracking: [
    () => ({ n: 4 + rnd(3) }),
    ({ n }) => {
      const safe = (q: number[]) =>
        q.every((a, i) => q.every((b, j) => i === j || (a !== b && Math.abs(a - b) !== Math.abs(i - j))));
      for (let k = 0; k < n ** n; k++) {
        const q = range(n).map((i) => Math.floor(k / n ** (n - 1 - i)) % n);
        if (safe(q)) return q;
      }
    },
  ],
  greedy: [
    () => ({ nums: some(1 + rnd(8), () => rnd(4)) }),
    ({ nums }) => {
      const go = (i: number): boolean => i >= nums.length - 1 || range(nums[i]).some((k) => go(i + k + 1));
      return go(0);
    },
  ],
  'dynamic-programming': [
    () => ({ coins: [...new Set(some(3, () => 1 + rnd(7)))].sort((a, b) => a - b), amount: 1 + rnd(12) }),
    ({ coins, amount }) => {
      const go = (a: number): number =>
          a
            ? Math.min(Infinity, ...coins.filter((c: number) => c <= a).map((c: number) => 1 + go(a - c)))
            : 0,
        n = go(amount);
      return n === Infinity ? -1 : n;
    },
  ],
  'dp-grid': [
    () => TOPICS['dp-grid'].random(),
    ({ R, C }) => {
      const go = (r: number, c: number): number => (r && c ? go(r - 1, c) + go(r, c - 1) : 1);
      return go(R - 1, C - 1);
    },
  ],
  'bit-manipulation': [
    () => TOPICS['bit-manipulation'].random(),
    ({ nums }) => nums.find((x: number) => nums.filter((y: number) => y === x).length === 1),
  ],
  'math-matrix': [
    () => TOPICS['math-matrix'].random(),
    ({ n }) => range(n * n).map((k) => (n - 1 - (k % n)) * n + Math.floor(k / n)),
  ],
};

for (const { id, name } of TOPIC_LIST) {
  test(`${name}: answers match brute force`, () => {
    const [make, solve] = BRUTE[id];
    for (let i = 0; i < 60; i++) {
      const input = make(),
        answer = play(TOPICS[id], input);
      // Two palindromes can tie for longest, so that one compares lengths.
      assert.deepEqual(
        id === 'strings' ? String(answer).length : answer,
        solve(input),
        JSON.stringify(input),
      );
    }
  });
}

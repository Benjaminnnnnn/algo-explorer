import { box, dot, line, pick, range, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { words: string[] };
type Step = {
  line: number;
  w: number;
  c?: number;
  made: number;
  path: number[];
  ends: number[];
  fresh?: boolean;
  end?: boolean;
};

export default defineTopic<Input, Step, { nodes: { ch: string; up: number; d: number }[] }>({
  title: 'Implement Trie',
  leetcode: 208,
  goal: 'Store words that share their beginnings',
  time: 'O(word length)',
  space: 'O(letters)',
  code: `def insert(root, word):
    node = root
    for ch in word:
        if ch not in node.next:
            node.next[ch] = Node()
        node = node.next[ch]
    node.end = True`,
  first: { words: ['car', 'cat', 'card', 'dog', 'do'] },
  preview: 0.5,
  random: () => ({
    words: pick([
      ['tea', 'ten', 'to', 'in', 'inn'],
      ['bee', 'bed', 'be', 'sob', 'so'],
      ['map', 'man', 'mane', 'pi', 'pin'],
      ['car', 'cat', 'card', 'dog', 'do'],
    ]),
  }),

  caption: (s, v) =>
    s.end
      ? 'Shared beginnings are stored once'
      : s.w < 0
        ? 'Start with an empty root'
        : s.c === undefined
          ? `Mark the end of “${v.words[s.w]}”`
          : s.fresh
            ? `“${v.words[s.w][s.c]}” is new, so add it`
            : `“${v.words[s.w][s.c]}” is already there, so share it`,

  run({ words }) {
    const N: { ch: string; up: number; d: number }[] = [{ ch: '', up: -1, d: 0 }],
      steps: Step[] = [{ line: 2, w: -1, made: 1, path: [0], ends: [] }],
      ends: number[] = [];
    words.forEach((word, w) => {
      let at = 0;
      const path = [0];
      [...word].forEach((ch, c) => {
        let k = N.findIndex((x) => x.up === at && x.ch === ch),
          fresh = k < 0;
        if (fresh) {
          k = N.length;
          N.push({ ch, up: at, d: c + 1 });
        }
        at = k;
        path.push(k);
        steps.push({ line: fresh ? 5 : 6, w, c, fresh, made: N.length, path: [...path], ends: [...ends] });
      });
      ends.push(at);
      steps.push({ line: 7, w, made: N.length, path: [...path], ends: [...ends] });
    });
    steps.push({ line: 7, end: true, w: words.length, made: N.length, path: [], ends: [...ends] });
    return {
      steps,
      nodes: N,
      answer: ends.map((e) => {
        let o = '';
        for (let k = e; k > 0; k = N[k].up) o = N[k].ch + o;
        return o;
      }),
    };
  },

  draw(v, s, run, W, H) {
    const N: { ch: string; up: number; d: number }[] = run.nodes,
      items: Item[] = [],
      X: number[] = [],
      D = Math.max(...N.map((n) => n.d));
    let leaf = 0;
    (function put(i: number) {
      const c = range(N.length).filter((j) => N[j].up === i);
      c.forEach(put);
      X[i] = c.length ? (X[c[0]] + X[c.at(-1)!]) / 2 : leaf++;
    })(0);
    const u = Math.min(150, (W - 20) / leaf),
      at = (i: number): Point => [W / 2 + (X[i] - (leaf - 1) / 2) * u, 84 + (N[i].d * (H - 114)) / D],
      z = Math.min(25, u * 0.36, (H - 114) / D / 2.7),
      p = Math.min(84, (W - 10) / v.words.length - 6);
    v.words.forEach((w, i) =>
      items.push(
        box('w' + i, W / 2 + (i - (v.words.length - 1) / 2) * (p + 6), 22, p, 34, {
          label: w,
          fs: Math.min(17, p * 0.28),
          r: 17,
          tone: i === s.w ? 'now' : i < s.w ? 'done' : undefined,
        }),
      ),
    );
    range(s.made).forEach((i) => {
      const [x, y] = at(i),
        on = s.path.includes(i),
        now = i === s.path.at(-1) && s.w >= 0;
      if (i) {
        const [a, b] = at(N[i].up);
        items.push(line('e' + i, a, b, x, y, { w: on ? 4 : 2, hue: on ? 'now' : undefined }));
      }
      items.push(
        dot('n' + i, x, y, i ? z : z * 0.55, {
          label: N[i].ch,
          fs: z * 0.86,
          solid: 1,
          tone: now ? 'now' : s.ends.includes(i) ? 'done' : on && i ? 'on' : i ? undefined : 'goal',
          from: i ? at(N[i].up) : undefined,
        }),
      );
    });
    return items;
  },
});

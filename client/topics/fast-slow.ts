import { dot, link, range, rnd, text, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { n: number; back: number };
type Step = { line: number; slow?: number; fast?: number; met?: boolean };

export default defineTopic<Input, Step>({
  title: 'Linked List Cycle',
  leetcode: 141,
  goal: 'Does the list loop back?',
  time: 'O(n)',
  space: 'O(1)',
  code: `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
  first: { n: 13, back: 4 },
  preview: 0.5,
  random: () => {
    const n = 9 + rnd(6);
    return { n, back: rnd(5) ? 1 + rnd(n - 6) : -1 };
  },

  caption: (s) =>
    s.met
      ? 'They meet, so there is a loop'
      : s.line === 8
        ? 'Fast hit the end. No loop'
        : s.line === 2
          ? 'Same start, different speeds'
          : 'Slow moves 1, fast moves 2',

  run({ n, back }) {
    const next = (i: number) => (i < 0 ? -1 : i + 1 < n ? i + 1 : back),
      steps: Step[] = [{ line: 2, slow: 0, fast: 0 }];
    let slow = 0,
      fast = 0;

    while (fast >= 0 && next(fast) >= 0) {
      slow = next(slow);
      fast = next(next(fast));
      if (slow === fast) {
        steps.push({ line: 7, slow, fast, met: true });
        return { steps, answer: true };
      }
      steps.push({ line: 5, slow, fast: fast < 0 ? undefined : fast });
    }

    steps.push({ line: 8 });
    return { steps, answer: false };
  },

  draw(v, s, run, W, H) {
    const n = v.n,
      loop = v.back < 0 ? 0 : n - v.back,
      tail = n - loop,
      R = Math.min(H / 2 - 52, W * 0.22),
      z = Math.min(21, W / 34),
      cx = tail ? W / 2 + Math.min(150, W * 0.2) : W / 2,
      gap = tail ? Math.min(72, (cx - R - 30) / tail) : 0,
      items: Item[] = [];
    const spot = (i: number): Point => {
      if (!loop) return [W / 2 + (i - (n - 1) / 2) * Math.min(70, (W - 60) / n), H / 2];
      if (i < tail) return [cx - R - (tail - i) * gap, H / 2];
      const angle = Math.PI + ((i - tail) * 2 * Math.PI) / loop;
      return [cx + R * Math.cos(angle), H / 2 + R * Math.sin(angle)];
    };
    range(n).forEach((i) => {
      const j = i + 1 < n ? i + 1 : v.back;
      if (j >= 0) items.push(link('e' + i, spot(i), spot(j), z + 2, z + 5, { arrow: 1 }));
      items.push(dot('n' + i, ...spot(i), z, { tone: s.met && i === s.slow ? 'ans' : undefined }));
    });

    const together = s.slow === s.fast;
    const runner = (k: 'slow' | 'fast', side: 1 | -1) => {
      const i = s[k];
      if (i === undefined) return;
      const [x, y] = spot(i),
        onRing = loop && i >= tail && !together;
      const dx = onRing ? (x - cx) / R : 0,
        dy = onRing ? (y - H / 2) / R : side;
      items.push({
        ...dot(k, x + (together ? side * 6 : 0), y, z * 0.78, {
          tone: s.met ? 'ans' : k === 'slow' ? 'on2' : 'now',
        }),
        top: 1,
      });
      items.push(
        text(k + 't', Math.max(22, Math.min(W - 22, x + dx * 48)), y + dy * 38, k, {
          bold: 1,
          hue: k === 'slow' ? 'blue' : 'now',
          top: 1,
        }),
      );
    };
    runner('fast', 1);
    runner('slow', -1);
    return items;
  },
});

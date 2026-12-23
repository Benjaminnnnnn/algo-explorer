import { dot, fit, line, row, some, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { lists: number[][] };
type Step = { line: number; heads: number[]; taken: number[]; done?: boolean };

export default defineTopic<Input, Step>({
  title: 'Merge k Sorted Lists',
  leetcode: 23,
  goal: 'Join sorted lists into one',
  time: 'O(n log k)',
  space: 'O(k)',
  code: `def merge_k(lists):
    heads = [l for l in lists if l]
    heap = MinHeap(heads, key=val)
    dummy = tail = ListNode()
    while heap:
        node = heap.pop()
        tail.next = tail = node
        if node.next:
            heap.push(node.next)
    return dummy.next`,
  first: {
    lists: [
      [1, 4, 9, 12],
      [2, 3, 7, 13],
      [5, 6, 10, 11],
    ],
  },
  thumb: {
    lists: [
      [1, 4, 9],
      [2, 3],
      [5, 6, 8],
    ],
  },
  preview: 0.3,
  random: () => {
    const a = some(12, 1, 14);
    return { lists: [0, 1, 2].map((k) => a.slice(k * 4, k * 4 + 4).sort((x, y) => x - y)) };
  },

  caption: (s) =>
    s.done
      ? 'One sorted list'
      : s.line === 3
        ? 'Only compare the first of each'
        : 'Take the smallest front node',

  run({ lists }) {
    // Nodes are numbered across all the lists, so `heads` and `taken` hold node numbers.
    const values = lists.flat(),
      heads = lists.map((_, i) => lists.slice(0, i).flat().length),
      ends = lists.map((l, i) => heads[i] + l.length),
      taken: number[] = [];
    const front = () => heads.filter((h, i) => h < ends[i]);
    const steps: Step[] = [{ line: 3, heads: front(), taken: [] }];

    while (front().length) {
      const node = front().reduce((a, b) => (values[b] < values[a] ? b : a));
      heads[heads.findIndex((h, i) => h === node && h < ends[i])]++; // A finished list's marker can equal the next list's first node.
      taken.push(node);
      steps.push({ line: 7, heads: front(), taken: [...taken] });
    }

    steps.push({ line: 10, heads: [], taken: [...taken], done: true });
    return { steps, answer: taken.map((i) => values[i]) };
  },

  draw(v, s, run, W, H) {
    const rows = v.lists.length,
      longest = Math.max(...v.lists.map((l) => l.length)),
      sx = Math.min(104, (W - 40) / longest),
      gy = (H - 104) / rows,
      z = Math.min(25, sx * 0.34, gy / 2 - 5),
      out = row(v.lists.flat().length, W, 58, 10),
      oy = H - 40,
      zo = Math.min(z, out.c / 2),
      items: Item[] = [];
    let id = 0;
    v.lists.forEach((list, r) =>
      list.forEach((x, i) => {
        const slot = s.taken.indexOf(id),
          y = gy * (r + 0.5) + 4,
          px = W / 2 + (i - (longest - 1) / 2) * sx,
          tone = 'l' + r;
        if (slot < 0) {
          if (i < list.length - 1)
            items.push(line('e' + id, px + z + 2, y, px + sx - z - 5, y, { arrow: 1 }));
          if (s.heads.includes(id)) items.push(dot('h' + id, px, y, z + 6, { tone: 'ring' }));
          items.push(dot('n' + id, px, y, z, { label: x, fs: fit(z * 2), tone }));
        } else {
          items.push({ ...dot('n' + id, out.at(slot), oy, zo, { label: x, fs: fit(zo * 2), tone }), top: 1 });
          if (slot)
            items.push(
              line('o' + slot, out.at(slot - 1) + zo, oy, out.at(slot) - zo, oy, {
                w: 3,
                hue: s.done ? 'ans' : undefined,
              }),
            );
        }
        id++;
      }),
    );
    items.push(line('cut', 20, H - 88, W - 20, H - 88, { w: 1, hue: 'grid' }));
    return items;
  },
});

import { box, dot, fit, line, range, row, some, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { nums: number[]; k: number };
type Step = {
  line: number;
  move: 'add' | 'up' | 'drop' | 'down' | 'done';
  index: number;
  heap: number[];
  now?: number;
};

export default defineTopic<Input, Step>({
  title: 'Kth Largest Element',
  leetcode: 215,
  goal: 'Find the kth largest',
  time: 'O(n log k)',
  space: 'O(k)',
  fields: { nums: 'nums', k: 'k' },
  check: ({ nums, k }) =>
    k > nums.length ? `k can't be more than ${nums.length}, the length of the list.` : '',
  code: `def kth_largest(nums, k):
    heap = []
    for n in nums:
        heappush(heap, n)
        if len(heap) > k:
            heappop(heap)
    return heap[0]`,
  first: { nums: [9, 4, 12, 7, 15, 3, 11, 18], k: 5 },
  preview: 0.6,
  thumbWidth: 600,
  random: () => ({ nums: some(8, 1, 20), k: 5 }),

  caption: (s, v) =>
    ({
      add: 'Add at the bottom',
      up: 'Smaller than its parent, so swap up',
      drop: 'Too many, so drop the smallest',
      down: 'Smaller child moves up',
      done: `Top of the heap is number ${v.k} from the top`,
    })[s.move],

  run({ nums, k }) {
    const heap: number[] = [],
      steps: Step[] = [],
      swap = (a: number, b: number) => ([heap[a], heap[b]] = [heap[b], heap[a]]);

    nums.forEach((x, index) => {
      const push = (move: Step['move'], now: number) =>
        steps.push({ line: move === 'add' || move === 'up' ? 4 : 6, move, index, heap: [...heap], now });
      let i = heap.push(x) - 1;
      push('add', i);
      for (let up = (i - 1) >> 1; i && heap[i] < heap[up]; up = (i - 1) >> 1) {
        swap(i, up);
        push('up', (i = up));
      }
      if (heap.length <= k) return;

      const last = heap.pop()!;
      if (heap.length) heap[0] = last;
      push('drop', 0);
      for (i = 0; ;) {
        let child = 2 * i + 1;
        if (heap[child + 1] < heap[child]) child++;
        if (child >= heap.length || heap[child] >= heap[i]) break;
        swap(i, child);
        push('down', (i = child));
      }
    });

    steps.push({ line: 7, move: 'done', index: nums.length, heap: [...heap] });
    return { steps, answer: heap[0] };
  },

  draw(v, s, run, W, H) {
    const done = s.move === 'done',
      input = row(v.nums.length, W, 46),
      depth = Math.ceil(Math.log2(v.k + 2)),
      z = Math.min(29, W / 16),
      width = Math.min(W - 20, 620),
      items: Item[] = [];
    const spot = (j: number): Point => {
      const d = Math.floor(Math.log2(j + 1)),
        across = j + 1 - 2 ** d;
      return [
        W / 2 - width / 2 + ((across + 0.5) / 2 ** d) * width,
        122 + (d * (H - 228)) / Math.max(1, depth - 1),
      ];
    };
    const tone = (j: number) => (done ? (j ? undefined : 'ans') : j === s.now ? 'now' : 'on');
    v.nums.forEach((x, j) =>
      items.push(
        box('c' + j, input.at(j), 32, input.c, input.c, {
          label: x,
          fs: fit(input.c),
          tone: j === s.index ? 'now' : j < s.index ? 'out' : undefined,
        }),
      ),
    );
    s.heap.forEach((x, j) => {
      if (j) items.push(line('e' + j, ...spot((j - 1) >> 1), ...spot(j), { w: 2.5 }));
      items.push(
        dot('n' + x, ...spot(j), z, {
          label: x,
          fs: 20,
          tone: tone(j),
          solid: 1,
          from: [input.at(v.nums.indexOf(x)), 32],
        }),
      );
    });
    const array = row(v.k + 1, W, 44, 4);
    range(v.k + 1).forEach((j) =>
      items.push(
        box('s' + j, array.at(j), H - 30, array.c, array.c, {
          label: s.heap[j] ?? '',
          fs: 17,
          tone: j < s.heap.length ? tone(j) : 'none',
        }),
      ),
    );
    return items;
  },
});

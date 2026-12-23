import { box, dot, link, range, rnd, text, type Item, type Point } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { rows: number; cols: number; grid: string };
type Step = {
  line: number;
  minute: number;
  rotten: (number | null)[];
  queue: number[];
  from?: number;
  spread: number[];
  done?: boolean;
};

export default defineTopic<Input, Step>({
  title: 'Rotting Oranges',
  leetcode: 994,
  goal: 'Minutes until every orange is rotten',
  time: 'O(rows × cols)',
  space: 'O(n)',
  code: `def oranges_rotting(grid):
    queue, fresh = find_oranges(grid)
    minutes = 0
    while queue and fresh:
        minutes += 1
        for _ in range(len(queue)):
            r, c = queue.popleft()
            for nr, nc in neighbours(r, c):
                if grid[nr][nc] == FRESH:
                    grid[nr][nc] = ROTTEN
                    fresh -= 1
                    queue.append((nr, nc))
    return minutes if fresh == 0 else -1`,
  first: { rows: 4, cols: 6, grid: '211101101111011110110011' },
  thumb: { rows: 3, cols: 5, grid: '211101111001101' },
  preview: 0.5,
  random: () => {
    const g: string[] = range(24).map(() => (rnd(5) ? '1' : '0'));
    g[rnd(24)] = '2';
    if (rnd(2)) g[rnd(24)] = '2';
    return { rows: 4, cols: 6, grid: g.join('') };
  },

  caption: (s, v, run) =>
    s.done
      ? run.answer === -1
        ? 'One was never reached'
        : `Done in ${run.answer} minutes`
      : s.from === undefined
        ? 'Rotten ones start in the queue'
        : `Minute ${s.minute}: spread to its neighbours`,

  run({ rows, cols, grid }) {
    const rotten: (number | null)[] = [...grid].map((c) => (c === '2' ? 0 : null)),
      steps: Step[] = [];
    const queue = range(rows * cols).filter((i) => grid[i] === '2');
    let fresh = [...grid].filter((c) => c === '1').length,
      minute = 0;
    const neighbours = (i: number) =>
      [
        i >= cols ? i - cols : -1,
        i % cols < cols - 1 ? i + 1 : -1,
        i + cols < rows * cols ? i + cols : -1,
        i % cols ? i - 1 : -1,
      ].filter((j) => j >= 0 && grid[j] === '1' && rotten[j] === null);
    const push = (step: Partial<Step> & { line: number }) =>
      steps.push({ minute, rotten: [...rotten], queue: [...queue], spread: [], ...step });

    push({ line: 2 });
    while (queue.length && fresh) {
      minute++;
      for (let left = queue.length; left; left--) {
        const from = queue.shift()!,
          spread = neighbours(from);
        for (const j of spread) {
          rotten[j] = minute;
          fresh--;
          queue.push(j);
        }
        push({ line: spread.length ? 10 : 9, from, spread });
      }
    }
    push({ line: 13, done: true });
    return { steps, answer: fresh ? -1 : minute };
  },

  draw(v, s, run, W, H) {
    const c = Math.min((H - 96) / v.rows, (W - 30) / v.cols, 88),
      at = (i: number): Point => [
        W / 2 + ((i % v.cols) - (v.cols - 1) / 2) * c,
        14 + c / 2 + Math.floor(i / v.cols) * c,
      ],
      items: Item[] = [];
    [...v.grid].forEach((cell, i) => {
      const minute = s.rotten[i];
      items.push(
        box('t' + i, ...at(i), c - 6, c - 6, {
          tone: cell === '0' ? 'none' : i === s.from ? 'cell-now' : undefined,
        }),
      );
      if (cell !== '0')
        items.push(
          dot('o' + i, ...at(i), c * 0.32, {
            tone: minute === null ? 'orange' : 'rot',
            label: minute ?? '',
            fs: c * 0.24,
          }),
        );
    });
    s.spread.forEach((j, i) =>
      items.push(
        link('s' + i, at(s.from!), at(j), c * 0.34, c * 0.34, { hue: 'now', w: 4, arrow: 1, top: 1 }),
      ),
    );

    const y = H - 30,
      x0 = Math.max(W / 2 - 110, 84),
      room = Math.min(7, Math.floor((W - x0 + 20) / 42));
    items.push(text('qt', x0 - 80, y, 'queue', { anchor: 'start', dim: 1 }));
    s.queue
      .slice(0, room)
      .forEach((i, j) =>
        items.push(dot('k' + i, x0 + j * 42, y, 16, { tone: 'rot', label: s.rotten[i]!, fs: 14 })),
      );
    return items;
  },
});

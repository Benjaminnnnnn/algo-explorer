import { box, pin, range, rnd, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { n: number };
type Step = { line: number; queens: number[]; move: 'start' | 'place' | 'undo' | 'done' };

/** Can any queen already on the board reach this square? `queens[r]` is the column used in row r. */
const attacked = (queens: number[], r: number, c: number) =>
  queens.some((q, i) => q === c || Math.abs(q - c) === r - i);

export default defineTopic<Input, Step>({
  title: 'N-Queens',
  leetcode: 51,
  goal: 'No two queens in line',
  time: 'O(n!)',
  space: 'O(n)',
  code: `def queens(n):
    cols = []
    def go(row):
        if row == n:
            return True
        for col in range(n):
            if safe(cols, row, col):
                cols.append(col)
                if go(row + 1):
                    return True
                cols.pop()
        return False
    go(0)
    return cols`,
  first: { n: 4 },
  preview: 0.75,
  random: () => ({ n: [4, 6][rnd(2)] }),

  caption: (s) =>
    ({
      start: 'One queen in every row',
      place: 'Place on the first safe square',
      undo: 'Stuck, so take one back',
      done: 'Solved',
    })[s.move],

  run({ n }) {
    const queens: number[] = [],
      steps: Step[] = [{ line: 2, queens: [], move: 'start' }];
    const go = (row: number): boolean => {
      if (row === n) return true;
      for (let col = 0; col < n; col++) {
        if (attacked(queens, row, col)) continue;
        queens.push(col);
        steps.push({ line: 8, queens: [...queens], move: 'place' });
        if (go(row + 1)) return true;
        queens.pop();
        steps.push({ line: 11, queens: [...queens], move: 'undo' });
      }
      return false;
    };
    go(0);
    steps.push({ line: 14, queens: [...queens], move: 'done' });
    return { steps, answer: queens };
  },

  draw(v, s, run, W, H) {
    const n = v.n,
      next = s.queens.length,
      done = s.move === 'done',
      c = Math.min((H - 30) / n, (W - 40) / n, 92),
      x0 = W / 2 - (n * c) / 2 + c / 2,
      y0 = H / 2 - (n * c) / 2 + c / 2,
      items: Item[] = [];
    range(n * n).forEach((k) => {
      const r = Math.floor(k / n),
        col = k % n,
        hit = !done && r >= next && attacked(s.queens, r, col);
      items.push(
        box('q' + k, x0 + col * c, y0 + r * c, c - 3, c - 3, {
          tone: hit ? 'hit' : (r + col) % 2 ? 'sq' : undefined,
          r: 6,
        }),
      );
      if (hit && r === next)
        items.push(text('x' + k, x0 + col * c, y0 + r * c, '×', { fs: c * 0.4, hue: 'bad' }));
    });
    s.queens.forEach((col, r) =>
      items.push({
        k: 'Q' + r,
        t: 'queen',
        x: x0 + col * c,
        y: y0 + r * c,
        s: c * 0.62,
        tone: done ? 'ans' : r === next - 1 && s.move === 'place' ? 'now' : 'on',
      }),
    );
    if (!done && next < n)
      items.push(
        pin('row', x0 - c * 0.5 - 14, y0 + next * c, x0 - c / 2 > 60 ? 'row' : '', { side: 1, hue: 'now' }),
      );
    return items;
  },
});

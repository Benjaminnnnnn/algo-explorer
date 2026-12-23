import { arc, box, range, rnd, text, type Item } from '../lib/draw.ts';
import { defineTopic } from '../lib/topic.ts';

type Input = { coins: number[]; amount: number };
type Step = { line: number; amount: number; made: boolean; done?: boolean };

/** The coins used for every amount from 0 up to `limit`, or null where it can't be made. */
const fewestCoins = (coins: number[], limit: number) => {
  const stacks: (number[] | null)[] = [[]];
  for (let a = 1; a <= limit; a++) {
    let best: number[] | null = null;
    for (const c of coins) {
      const rest = c <= a ? stacks[a - c] : null;
      if (rest && (!best || rest.length + 1 < best.length)) best = [...rest, c];
    }
    stacks[a] = best;
  }
  return stacks;
};

export default defineTopic<Input, Step>({
  title: 'Coin Change',
  leetcode: 322,
  goal: 'Make each amount with the fewest coins',
  time: 'O(amount × coins)',
  space: 'O(n)',
  fields: { coins: 'coins', amount: 'amount' },
  code: `def coin_change(coins, amount):
    dp = [0] + [inf] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    found = dp[amount] < inf
    return dp[amount] if found else -1`,
  first: { coins: [1, 4, 5], amount: 13 },
  thumb: { coins: [1, 4, 5], amount: 8 },
  preview: 0.9,
  random: () => {
    const c = [
      [1, 4, 5],
      [1, 3, 4],
      [1, 5, 6],
      [2, 3, 7],
      [1, 4, 6],
    ][rnd(5)];
    return { coins: c, amount: 10 + rnd(4) };
  },

  caption: (s, v) =>
    s.done && s.made
      ? `Fewest coins for ${v.amount}`
      : !s.made
        ? "Can't be made"
        : s.line === 2
          ? '0 needs no coins'
          : 'Copy the shortest stack, add one coin',

  run({ coins, amount }) {
    const stacks = fewestCoins(coins, amount),
      made = (a: number) => stacks[a] !== null;
    const steps: Step[] = range(amount + 1).map((a) => ({
      line: !a ? 2 : made(a) ? 6 : 4,
      amount: a,
      made: made(a),
    }));
    steps.push({ line: 8, amount, made: made(amount), done: true });
    return { steps, answer: stacks[amount]?.length ?? -1 };
  },

  draw(v, s, run, W, H) {
    const N = v.amount,
      a = s.amount,
      stacks = fewestCoins(v.coins, N),
      gap = Math.min(68, (W - 24) / (N + 1)),
      at = (x: number) => W / 2 + (x - N / 2) * gap,
      foot = H - 58,
      w = gap - 8,
      items: Item[] = [];
    const height = (x: number) => stacks[x]?.length ?? 0,
      h = Math.min(46, (foot - 120) / Math.max(1, ...stacks.map((_, x) => height(x))));
    range(N + 1).forEach((x) => {
      const source = !s.done && v.coins.includes(a - x);
      items.push(
        box('n' + x, at(x), foot + 26, w, 30, {
          label: x,
          fs: Math.min(16, w * 0.5),
          tone: x === a ? (s.done && s.made ? 'ans' : 'now') : source ? 'on' : undefined,
        }),
      );
      if (x > a) return;
      const stack = stacks[x];
      if (!stack) {
        items.push(text('no' + x, at(x), foot - 14, '×', { fs: 20, dim: 1 }));
        return;
      }
      stack.forEach((c, i) => {
        const y = foot - h / 2 - i * h,
          copied = i < stack.length - 1;
        items.push(
          box(`s${x}-${i}`, at(x), y, w, h - 3, {
            label: c,
            fs: Math.min(15, h * 0.6),
            tone: 'coin' + v.coins.indexOf(c),
            o: s.done && x !== N ? 0.25 : 1,
            from: copied ? [at(x - stack[stack.length - 1]), y] : [at(x), y - 70],
          }),
        );
      });
    });
    if (!s.done && a)
      v.coins.forEach((c, i) => {
        if (c <= a)
          items.push(
            arc(
              'a' + i,
              at(a - c),
              at(a),
              foot - Math.max(1, height(a - c), height(a)) * h - 12,
              20 + 32 * i,
              { tone: 'coin' + i, label: '+' + c },
            ),
          );
      });
    return items;
  },
});

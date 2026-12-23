import { useSyncExternalStore } from 'react';

/** Finished problems, by LeetCode number. Kept in this browser only. */
const KEY = 'algo-explorer:done';
const listeners = new Set<() => void>();
const read = (): ReadonlySet<number> => {
  try {
    return new Set<number>(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return new Set();
  }
};
let done = read();
const publish = (next: ReadonlySet<number>) => {
  done = next;
  listeners.forEach((l) => l());
};

const toggle = (number: number) => {
  const next = new Set(done);
  if (!next.delete(number)) next.add(number);
  try {
    localStorage.setItem(KEY, JSON.stringify([...next]));
  } catch {
    /* Private browsing: ticks last until the page closes. */
  }
  publish(next);
};
const subscribe = (listener: () => void) => {
  const otherTab = (e: StorageEvent) => e.key === KEY && publish(read());
  listeners.add(listener);
  addEventListener('storage', otherTab);
  return () => {
    listeners.delete(listener);
    removeEventListener('storage', otherTab);
  };
};

export const useProgress = () => ({ done: useSyncExternalStore(subscribe, () => done), toggle });
export const tally = (problems: { number: number }[], finished: ReadonlySet<number>) =>
  `${problems.filter((p) => finished.has(p.number)).length} of ${problems.length}`;

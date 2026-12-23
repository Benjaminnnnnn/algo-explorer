import type { Topic } from '../lib/topic.ts';
import recursion from './recursion.ts';
import sorting from './sorting.ts';
import arraysHashing from './arrays-hashing.ts';
import strings from './strings.ts';
import twoPointers from './two-pointers.ts';
import slidingWindow from './sliding-window.ts';
import prefixSums from './prefix-sums.ts';
import binarySearch from './binary-search.ts';
import intervals from './intervals.ts';
import linkedLists from './linked-lists.ts';
import fastSlow from './fast-slow.ts';
import stacksQueues from './stacks-queues.ts';
import monotonicStack from './monotonic-stack.ts';
import trees from './trees.ts';
import tries from './tries.ts';
import heaps from './heaps.ts';
import dfsBfs from './dfs-bfs.ts';
import topologicalSort from './topological-sort.ts';
import unionFind from './union-find.ts';
import shortestPaths from './shortest-paths.ts';
import backtracking from './backtracking.ts';
import greedy from './greedy.ts';
import dynamicProgramming from './dynamic-programming.ts';
import dpGrid from './dp-grid.ts';
import bitManipulation from './bit-manipulation.ts';
import mathMatrix from './math-matrix.ts';

export const TOPICS = {
  recursion,
  sorting,
  'arrays-hashing': arraysHashing,
  strings,
  'two-pointers': twoPointers,
  'sliding-window': slidingWindow,
  'prefix-sums': prefixSums,
  'binary-search': binarySearch,
  intervals,
  'linked-lists': linkedLists,
  'fast-slow': fastSlow,
  'stacks-queues': stacksQueues,
  'monotonic-stack': monotonicStack,
  trees,
  tries,
  heaps,
  'dfs-bfs': dfsBfs,
  'topological-sort': topologicalSort,
  'union-find': unionFind,
  'shortest-paths': shortestPaths,
  backtracking,
  greedy,
  'dynamic-programming': dynamicProgramming,
  'dp-grid': dpGrid,
  'bit-manipulation': bitManipulation,
  'math-matrix': mathMatrix,
} satisfies Record<string, Topic>;
export type TopicId = keyof typeof TOPICS;

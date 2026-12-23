import type { TopicId } from '../topics/index.ts';

/** The study order. Links, numbers and names were checked against a public index of LeetCode problems. */
export interface Problem {
  number: number;
  name: string;
  slug: string;
  mustKnow?: boolean;
}
export interface TopicInfo {
  id: TopicId;
  name: string;
  clue: string;
  problems: Problem[];
}
export interface StudyStep {
  name: string;
  topics: TopicInfo[];
}

const p = (number: number, name: string, slug: string): Problem => ({ number, name, slug });
const must = (number: number, name: string, slug: string): Problem => ({
  number,
  name,
  slug,
  mustKnow: true,
});

/** The first problem in each topic is the one with a visualization. */
export const CURRICULUM: StudyStep[] = [
  {
    name: 'Basics',
    topics: [
      {
        id: 'recursion',
        name: 'Recursion',
        clue: 'Can a smaller version of the same question help? Trust it, then combine.',
        problems: [
          p(509, 'Fibonacci Number', 'fibonacci-number'),
          p(344, 'Reverse String', 'reverse-string'),
          p(50, 'Pow(x, n)', 'powx-n'),
          p(24, 'Swap Nodes in Pairs', 'swap-nodes-in-pairs'),
        ],
      },
      {
        id: 'sorting',
        name: 'Sorting',
        clue: 'Would it be easy if the input were in order? Sort it first.',
        problems: [
          p(912, 'Sort an Array', 'sort-an-array'),
          p(88, 'Merge Sorted Array', 'merge-sorted-array'),
          p(75, 'Sort Colors', 'sort-colors'),
          p(148, 'Sort List', 'sort-list'),
          p(179, 'Largest Number', 'largest-number'),
        ],
      },
    ],
  },
  {
    name: 'Arrays & strings',
    topics: [
      {
        id: 'arrays-hashing',
        name: 'Arrays & Hashing',
        clue: 'Asking “have I seen this before?” Keep a hash map.',
        problems: [
          must(1, 'Two Sum', 'two-sum'),
          must(49, 'Group Anagrams', 'group-anagrams'),
          p(128, 'Longest Consecutive Sequence', 'longest-consecutive-sequence'),
          p(217, 'Contains Duplicate', 'contains-duplicate'),
        ],
      },
      {
        id: 'strings',
        name: 'Strings',
        clue: 'Counting letters or mirrored text? Use a count table, or grow from the centre.',
        problems: [
          must(5, 'Longest Palindromic Substring', 'longest-palindromic-substring'),
          must(242, 'Valid Anagram', 'valid-anagram'),
          p(125, 'Valid Palindrome', 'valid-palindrome'),
          p(647, 'Palindromic Substrings', 'palindromic-substrings'),
        ],
      },
      {
        id: 'two-pointers',
        name: 'Two Pointers',
        clue: 'A sorted list, or a pair from both ends? Walk inwards.',
        problems: [
          must(11, 'Container With Most Water', 'container-with-most-water'),
          must(15, '3Sum', '3sum'),
          p(167, 'Two Sum II', 'two-sum-ii-input-array-is-sorted'),
          p(42, 'Trapping Rain Water', 'trapping-rain-water'),
        ],
      },
      {
        id: 'sliding-window',
        name: 'Sliding Window',
        clue: 'Longest or shortest stretch in a row? Slide a window.',
        problems: [
          must(
            3,
            'Longest Substring Without Repeating Characters',
            'longest-substring-without-repeating-characters',
          ),
          must(76, 'Minimum Window Substring', 'minimum-window-substring'),
          p(209, 'Minimum Size Subarray Sum', 'minimum-size-subarray-sum'),
          p(567, 'Permutation in String', 'permutation-in-string'),
        ],
      },
      {
        id: 'prefix-sums',
        name: 'Prefix Sums',
        clue: 'Adding up many stretches? Save running totals.',
        problems: [
          p(303, 'Range Sum Query', 'range-sum-query-immutable'),
          must(560, 'Subarray Sum Equals K', 'subarray-sum-equals-k'),
          must(238, 'Product of Array Except Self', 'product-of-array-except-self'),
          p(525, 'Contiguous Array', 'contiguous-array'),
        ],
      },
      {
        id: 'binary-search',
        name: 'Binary Search',
        clue: 'Sorted, or a yes-or-no that flips once? Cut it in half.',
        problems: [
          must(704, 'Binary Search', 'binary-search'),
          must(33, 'Search in Rotated Sorted Array', 'search-in-rotated-sorted-array'),
          p(4, 'Median of Two Sorted Arrays', 'median-of-two-sorted-arrays'),
          p(875, 'Koko Eating Bananas', 'koko-eating-bananas'),
        ],
      },
      {
        id: 'intervals',
        name: 'Intervals',
        clue: 'Start and end times? Sort by start.',
        problems: [
          must(56, 'Merge Intervals', 'merge-intervals'),
          p(57, 'Insert Interval', 'insert-interval'),
          p(435, 'Non-overlapping Intervals', 'non-overlapping-intervals'),
          p(986, 'Interval List Intersections', 'interval-list-intersections'),
        ],
      },
    ],
  },
  {
    name: 'Lists & stacks',
    topics: [
      {
        id: 'linked-lists',
        name: 'Linked Lists',
        clue: 'Rewiring nodes? Save the next one before you move a link.',
        problems: [
          p(23, 'Merge k Sorted Lists', 'merge-k-sorted-lists'),
          must(206, 'Reverse Linked List', 'reverse-linked-list'),
          must(21, 'Merge Two Sorted Lists', 'merge-two-sorted-lists'),
          p(143, 'Reorder List', 'reorder-list'),
          must(146, 'LRU Cache', 'lru-cache'),
        ],
      },
      {
        id: 'fast-slow',
        name: 'Fast & Slow Pointers',
        clue: 'A loop, or the middle of a list? Use two speeds.',
        problems: [
          must(141, 'Linked List Cycle', 'linked-list-cycle'),
          p(287, 'Find the Duplicate Number', 'find-the-duplicate-number'),
          p(876, 'Middle of the Linked List', 'middle-of-the-linked-list'),
          p(202, 'Happy Number', 'happy-number'),
        ],
      },
      {
        id: 'stacks-queues',
        name: 'Stacks & Queues',
        clue: 'Does the last thing opened close first? Use a stack.',
        problems: [
          must(20, 'Valid Parentheses', 'valid-parentheses'),
          p(155, 'Min Stack', 'min-stack'),
          p(150, 'Evaluate Reverse Polish Notation', 'evaluate-reverse-polish-notation'),
          p(232, 'Implement Queue using Stacks', 'implement-queue-using-stacks'),
        ],
      },
      {
        id: 'monotonic-stack',
        name: 'Monotonic Stack',
        clue: 'Looking for the next bigger or smaller one? Keep the waiting ones on a stack.',
        problems: [
          must(739, 'Daily Temperatures', 'daily-temperatures'),
          p(496, 'Next Greater Element I', 'next-greater-element-i'),
          p(84, 'Largest Rectangle in Histogram', 'largest-rectangle-in-histogram'),
          p(901, 'Online Stock Span', 'online-stock-span'),
        ],
      },
    ],
  },
  {
    name: 'Trees & heaps',
    topics: [
      {
        id: 'trees',
        name: 'Trees',
        clue: 'Solve the left, solve the right, then combine.',
        problems: [
          must(226, 'Invert Binary Tree', 'invert-binary-tree'),
          must(236, 'Lowest Common Ancestor', 'lowest-common-ancestor-of-a-binary-tree'),
          must(98, 'Validate Binary Search Tree', 'validate-binary-search-tree'),
          p(104, 'Maximum Depth of Binary Tree', 'maximum-depth-of-binary-tree'),
        ],
      },
      {
        id: 'tries',
        name: 'Tries',
        clue: 'Many words, and prefixes matter? Share their beginnings.',
        problems: [
          must(208, 'Implement Trie', 'implement-trie-prefix-tree'),
          p(211, 'Add and Search Words', 'design-add-and-search-words-data-structure'),
          p(212, 'Word Search II', 'word-search-ii'),
          p(648, 'Replace Words', 'replace-words'),
        ],
      },
      {
        id: 'heaps',
        name: 'Heaps',
        clue: 'Top k, or always the smallest next? Keep a heap.',
        problems: [
          p(215, 'Kth Largest Element', 'kth-largest-element-in-an-array'),
          must(347, 'Top K Frequent Elements', 'top-k-frequent-elements'),
          p(295, 'Find Median from Data Stream', 'find-median-from-data-stream'),
          p(973, 'K Closest Points to Origin', 'k-closest-points-to-origin'),
          p(621, 'Task Scheduler', 'task-scheduler'),
        ],
      },
    ],
  },
  {
    name: 'Graphs',
    topics: [
      {
        id: 'dfs-bfs',
        name: 'DFS & BFS',
        clue: 'Fewest steps? Spread out with BFS. Visit everything? Either works.',
        problems: [
          must(994, 'Rotting Oranges', 'rotting-oranges'),
          must(200, 'Number of Islands', 'number-of-islands'),
          p(102, 'Level Order Traversal', 'binary-tree-level-order-traversal'),
          p(133, 'Clone Graph', 'clone-graph'),
          p(417, 'Pacific Atlantic Water Flow', 'pacific-atlantic-water-flow'),
          p(127, 'Word Ladder', 'word-ladder'),
        ],
      },
      {
        id: 'topological-sort',
        name: 'Topological Sort',
        clue: 'Some things must come before others? Take what needs nothing.',
        problems: [
          must(207, 'Course Schedule', 'course-schedule'),
          p(210, 'Course Schedule II', 'course-schedule-ii'),
          p(310, 'Minimum Height Trees', 'minimum-height-trees'),
          p(
            2115,
            'Find All Possible Recipes from Given Supplies',
            'find-all-possible-recipes-from-given-supplies',
          ),
        ],
      },
      {
        id: 'union-find',
        name: 'Union-Find',
        clue: 'Are these two connected yet? Merge groups as links arrive.',
        problems: [
          p(684, 'Redundant Connection', 'redundant-connection'),
          p(547, 'Number of Provinces', 'number-of-provinces'),
          p(721, 'Accounts Merge', 'accounts-merge'),
          p(1584, 'Min Cost to Connect All Points', 'min-cost-to-connect-all-points'),
        ],
      },
      {
        id: 'shortest-paths',
        name: 'Shortest Paths',
        clue: 'Steps with different costs? Always settle the closest one.',
        problems: [
          p(743, 'Network Delay Time', 'network-delay-time'),
          p(787, 'Cheapest Flights Within K Stops', 'cheapest-flights-within-k-stops'),
          p(1631, 'Path With Minimum Effort', 'path-with-minimum-effort'),
          p(778, 'Swim in Rising Water', 'swim-in-rising-water'),
        ],
      },
    ],
  },
  {
    name: 'Choices',
    topics: [
      {
        id: 'backtracking',
        name: 'Backtracking',
        clue: 'Need every combination? Try one, go deeper, undo it.',
        problems: [
          p(51, 'N-Queens', 'n-queens'),
          must(78, 'Subsets', 'subsets'),
          p(46, 'Permutations', 'permutations'),
          p(39, 'Combination Sum', 'combination-sum'),
          p(79, 'Word Search', 'word-search'),
        ],
      },
      {
        id: 'greedy',
        name: 'Greedy',
        clue: 'Does the best choice now never hurt later? Take it.',
        problems: [
          must(55, 'Jump Game', 'jump-game'),
          p(45, 'Jump Game II', 'jump-game-ii'),
          p(134, 'Gas Station', 'gas-station'),
          p(763, 'Partition Labels', 'partition-labels'),
        ],
      },
      {
        id: 'dynamic-programming',
        name: 'Dynamic Programming',
        clue: 'Fewest, most or how many ways? Build up from smaller answers.',
        problems: [
          must(322, 'Coin Change', 'coin-change'),
          must(198, 'House Robber', 'house-robber'),
          p(300, 'Longest Increasing Subsequence', 'longest-increasing-subsequence'),
          p(70, 'Climbing Stairs', 'climbing-stairs'),
          p(139, 'Word Break', 'word-break'),
        ],
      },
      {
        id: 'dp-grid',
        name: 'DP on a Grid',
        clue: 'Two strings or a grid? Fill a table, cell by cell.',
        problems: [
          p(62, 'Unique Paths', 'unique-paths'),
          must(1143, 'Longest Common Subsequence', 'longest-common-subsequence'),
          p(72, 'Edit Distance', 'edit-distance'),
          p(64, 'Minimum Path Sum', 'minimum-path-sum'),
        ],
      },
    ],
  },
  {
    name: 'Extras',
    topics: [
      {
        id: 'bit-manipulation',
        name: 'Bit Manipulation',
        clue: 'Pairs that cancel out? Try XOR.',
        problems: [
          p(136, 'Single Number', 'single-number'),
          p(191, 'Number of 1 Bits', 'number-of-1-bits'),
          p(338, 'Counting Bits', 'counting-bits'),
          p(268, 'Missing Number', 'missing-number'),
        ],
      },
      {
        id: 'math-matrix',
        name: 'Math & Matrix',
        clue: 'Turning or walking a grid? Do it in two simple passes.',
        problems: [
          p(48, 'Rotate Image', 'rotate-image'),
          p(54, 'Spiral Matrix', 'spiral-matrix'),
          p(73, 'Set Matrix Zeroes', 'set-matrix-zeroes'),
          p(289, 'Game of Life', 'game-of-life'),
        ],
      },
    ],
  },
];

export const TOPIC_LIST = CURRICULUM.flatMap((step) => step.topics);

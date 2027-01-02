/** The order problems are listed in, which is also a good order to learn them in. `lesson` is a concept slug, if one fits. */
export const TRACKS = {
  'leetcode': {
    label: 'LeetCode',
    groups: [
      { name: 'Arrays & Hashing', about: 'Trade a little memory for an instant lookup.', lesson: 'hash-table-internals' },
      { name: 'Two Pointers', about: 'Walk a list from two places at once.', lesson: 'two-pointers' },
      { name: 'Sliding Window', about: 'Grow and shrink a range instead of starting over.', lesson: 'sliding-window' },
      { name: 'Stack', about: 'The newest unfinished thing is the one you need next.', lesson: 'monotonic-stack' },
      { name: 'Binary Search', about: 'Throw away half of what is left at every step.', lesson: 'binary-search' },
      { name: 'Linked List', about: 'Rewire arrows without losing the rest of the list.', lesson: 'reverse-linked-list' },
      { name: 'Trees', about: 'Solve both subtrees, then combine the answers.', lesson: 'dfs-preorder' },
      { name: 'Tries', about: 'Words that share a beginning share a path.', lesson: 'trie' },
      { name: 'Heaps', about: 'Always have the smallest or largest at hand.', lesson: 'heap-operations' },
      { name: 'Backtracking', about: 'Choose, explore, undo.', lesson: 'dfs-graph' },
      { name: 'Graphs', about: 'Visit everything once, in the right order.', lesson: 'breadth-first-search' },
      { name: 'Weighted Graphs', about: 'When every road has a cost.', lesson: 'dijkstra' },
      { name: '1-D DP', about: 'Build the answer for n from the answers before it.', lesson: 'memoization-vs-tabulation' },
      { name: '2-D DP', about: 'The same idea, with two things changing.', lesson: 'longest-common-subsequence' },
      { name: 'Greedy', about: 'Take the best step now, and prove it never hurts.', lesson: 'kadanes-algorithm' },
      { name: 'Intervals', about: 'Sort by time, then sweep.' },
      { name: 'Math & Geometry', about: 'Find the rule behind the numbers.' },
      { name: 'Bit Manipulation', about: 'Work on all the bits of a number at once.', lesson: 'bitmask-dp' },
    ],
  },
  'system-design': {
    label: 'System design',
    groups: [
      { name: 'Building blocks', about: 'Small services that almost every large system contains.', lesson: 'system-design-key-value-store' },
      { name: 'Social & messaging', about: 'Getting one message to many people, fast.', lesson: 'system-design-chat' },
      { name: 'Media & files', about: 'Storing and moving things that are big.', lesson: 'system-design-video-streaming' },
      { name: 'Search & location', about: 'Finding the right thing out of billions.', lesson: 'system-design-search-engine' },
      { name: 'Money & bookings', about: 'Where doing something twice is a disaster.', lesson: 'system-design-payment-system' },
      { name: 'Data & compute', about: 'Running work and counting things at scale.', lesson: 'system-design-monitoring' },
    ],
  },
}

export const LEVELS = { beginner: 'Easy', intermediate: 'Medium', advanced: 'Hard' }

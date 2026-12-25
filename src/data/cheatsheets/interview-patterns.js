const interviewPatterns = {
  id: 'interview-patterns',
  title: 'Coding Interview Patterns',
  color: 'lime',
  category: 'Algorithms',
  description: 'Recognize the pattern, then reach for the template: two pointers, sliding window, BFS, DP, and more in Python',
  sections: [
    {
      title: 'Spot the Pattern',
      items: [
        { label: 'Signal -> pattern', language: 'text', code: `Sorted array, find a pair/triple        -> two pointers
Longest/shortest contiguous subarray     -> sliding window
Subarray sum equals k, range sums        -> prefix sums + hash map
Sorted input, or "minimum X such that"   -> binary search (on index or answer)
Next greater/smaller element             -> monotonic stack
Top k, k-th largest, merge k lists       -> heap
Shortest path, unweighted / grid         -> BFS
Dependencies, ordering, cycle detection  -> topological sort
Connected groups, "are these linked"     -> union-find
All combinations / permutations          -> backtracking
Overlapping subproblems, "count ways"    -> dynamic programming
Overlapping ranges, meeting rooms        -> sort intervals by start` },
        { label: 'Constraints -> target complexity', language: 'text', code: `n ≤ 10          O(n!)        permutations
n ≤ 20          O(2ⁿ)        subsets, bitmask
n ≤ 500         O(n³)
n ≤ 5,000       O(n²)
n ≤ 10⁶         O(n log n)   sort, heap, binary search
n > 10⁶         O(n) or O(log n)`, note: 'Read the constraints first: they usually tell you which pattern the interviewer expects' },
      ]
    },
    {
      title: 'Two Pointers & Sliding Window',
      items: [
        { label: 'Pair sum in a sorted array', language: 'python', code: `def two_sum_sorted(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        s = nums[lo] + nums[hi]
        if s == target:
            return lo, hi
        if s < target:
            lo += 1
        else:
            hi -= 1
    return None`, note: 'O(n) time, O(1) space. Works because moving a pointer only ever discards impossible pairs' },
        { label: 'Variable window', language: 'python', code: `def longest_unique_substring(s):
    last_seen = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1      # shrink past the repeat
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best`, note: 'Grow the right edge every step; move the left edge only when the window becomes invalid' },
        { label: 'Fixed window', language: 'python', code: `def max_sum_k(nums, k):
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]   # add new, drop old
        best = max(best, window)
    return best` },
      ]
    },
    {
      title: 'Prefix Sums & Binary Search',
      items: [
        { label: 'Count subarrays summing to k', language: 'python', code: `from collections import defaultdict

def subarray_sum(nums, k):
    seen = defaultdict(int)
    seen[0] = 1                    # empty prefix
    total = count = 0
    for x in nums:
        total += x
        count += seen[total - k]   # earlier prefixes that leave exactly k
        seen[total] += 1
    return count`, note: 'sum(i..j) = prefix[j] - prefix[i-1]. Works with negative numbers, unlike a sliding window' },
        { label: 'Lower bound', language: 'python', code: `def lower_bound(nums, target):     # first index with nums[i] >= target
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo

# Same as: bisect.bisect_left(nums, target)`, note: 'Half-open range [lo, hi) and lo < hi avoids most off-by-one bugs' },
        { label: 'Binary search on the answer', language: 'python', code: `def smallest_feasible(lo, hi, ok):  # ok(x) is False...False, True...True
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo

# e.g. minimum ship capacity to deliver in D days:
# ok = lambda cap: days_needed(weights, cap) <= D`, note: 'Use it whenever the answer is a number and "is x enough?" is easy to check' },
      ]
    },
    {
      title: 'Stacks & Heaps',
      items: [
        { label: 'Monotonic stack: next greater', language: 'python', code: `def next_greater(nums):
    result = [-1] * len(nums)
    stack = []                         # indices; their values are decreasing
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            result[stack.pop()] = x
        stack.append(i)
    return result`, note: 'Each index is pushed and popped once, so O(n). Also solves daily temperatures and largest rectangle in histogram' },
        { label: 'Top k with a heap', language: 'python', code: `import heapq

def k_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)        # drop the smallest
    return heap                        # O(n log k)

heapq.nlargest(k, nums)                # built-in shortcut`, note: 'heapq is a min-heap. For a max-heap push -x, or push (-priority, item) tuples' },
      ]
    },
    {
      title: 'Graphs',
      items: [
        { label: 'BFS shortest path on a grid', language: 'python', code: `from collections import deque

def shortest_path(grid, start, goal):
    rows, cols = len(grid), len(grid[0])
    queue = deque([(start, 0)])
    seen = {start}
    while queue:
        (r, c), dist = queue.popleft()
        if (r, c) == goal:
            return dist
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if (0 <= nr < rows and 0 <= nc < cols
                    and grid[nr][nc] != '#' and (nr, nc) not in seen):
                seen.add((nr, nc))     # mark when enqueued, not when popped
                queue.append(((nr, nc), dist + 1))
    return -1` },
        { label: 'Topological sort (Kahn)', language: 'python', code: `from collections import deque

def topo_sort(n, edges):               # (u, v): u must come before v
    graph = [[] for _ in range(n)]
    indegree = [0] * n
    for u, v in edges:
        graph[u].append(v)
        indegree[v] += 1
    queue = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while queue:
        u = queue.popleft()
        order.append(u)
        for v in graph[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                queue.append(v)
    return order if len(order) == n else []   # [] means there is a cycle` },
        { label: 'Union-find', language: 'python', code: `class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]  # path halving
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False               # already connected (cycle in an undirected graph)
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        return True`, note: 'Nearly O(1) per operation. Use for connected components, Kruskal, and redundant-edge problems' },
      ]
    },
    {
      title: 'Backtracking',
      items: [
        { label: 'Subsets', language: 'python', code: `def subsets(nums):
    result, path = [], []
    def backtrack(start):
        result.append(path[:])         # copy the current choice
        for i in range(start, len(nums)):
            path.append(nums[i])       # choose
            backtrack(i + 1)           # explore
            path.pop()                 # un-choose
    backtrack(0)
    return result` },
        { label: 'Permutations', language: 'python', code: `def permutations(nums):
    result, path = [], []
    used = [False] * len(nums)
    def backtrack():
        if len(path) == len(nums):
            result.append(path[:])
            return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True
                path.append(x)
                backtrack()
                path.pop()
                used[i] = False
    backtrack()
    return result`, note: 'Prune early: return as soon as a partial path cannot lead to a valid answer' },
      ]
    },
    {
      title: 'Dynamic Programming',
      items: [
        { label: 'Recipe', language: 'text', code: `1. State: what does dp[i] (or dp[i][j]) mean, in words?
2. Recurrence: how does it follow from smaller states?
3. Base cases
4. Order: fill so every dependency is ready (or memoize recursion)
5. Answer: which cell holds it?` },
        { label: 'Top-down (memoized)', language: 'python', code: `from functools import cache

def min_coins(coins, amount):
    @cache
    def dp(a):
        if a == 0:
            return 0
        if a < 0:
            return float('inf')
        return 1 + min(dp(a - c) for c in coins)
    best = dp(amount)
    return -1 if best == float('inf') else best`, note: 'Fast to write. Deep inputs can hit the recursion limit; switch to bottom-up then' },
        { label: 'Bottom-up 2D: longest common subsequence', language: 'python', code: `def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[len(a)][len(b)]` },
        { label: 'Common DP shapes', language: 'text', code: `1D linear       climbing stairs, house robber, max subarray (Kadane)
Knapsack        coin change, subset sum, partition equal sum
Two sequences   LCS, edit distance
Grid            unique paths, min path sum
Intervals       burst balloons, palindrome partitioning` },
      ]
    },
    {
      title: 'Intervals & Interview Flow',
      items: [
        { label: 'Merge intervals', language: 'python', code: `def merge(intervals):
    intervals.sort(key=lambda iv: iv[0])
    merged = []
    for start, end in intervals:
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged` },
        { label: 'How to run the 45 minutes', language: 'text', code: `1. Restate the problem, ask about edge cases and input size
2. Work one small example by hand
3. Say the brute force and its complexity
4. Name the pattern and the better complexity
5. Code it, talking through decisions
6. Test: example, empty input, one element, duplicates, negatives
7. State final time and space complexity` },
      ]
    },
    {
      title: 'Linked Lists & Trees',
      items: [
        { label: 'Reverse a linked list', language: 'python', code: `def reverse(head):\n    prev = None\n    while head:\n        head.next, prev, head = prev, head, head.next\n    return prev` },
        { label: 'Fast and slow pointers', language: 'python', code: `def middle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n    return slow\n\ndef has_cycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n        if slow is fast:\n            return True\n    return False` },
        { label: 'Tree recursion', language: 'python', code: `def max_depth(node):\n    return 0 if not node else 1 + max(max_depth(node.left), max_depth(node.right))\n\ndef is_bst(node, lo=float("-inf"), hi=float("inf")):\n    if not node:\n        return True\n    return lo < node.val < hi and is_bst(node.left, lo, node.val) and is_bst(node.right, node.val, hi)\n\ndef lca(node, p, q):                 # lowest common ancestor\n    if not node or node is p or node is q:\n        return node\n    left, right = lca(node.left, p, q), lca(node.right, p, q)\n    return node if left and right else left or right` },
        { label: 'Level order', language: 'python', code: `from collections import deque\n\ndef levels(root):\n    out, queue = [], deque([root] if root else [])\n    while queue:\n        out.append([n.val for n in queue])\n        for _ in range(len(queue)):\n            n = queue.popleft()\n            queue.extend(c for c in (n.left, n.right) if c)\n    return out` },
      ]
    },
    {
      title: 'More Array & String Patterns',
      items: [
        { label: 'Three sum', language: 'python', code: `def three_sum(nums):\n    nums.sort()\n    out = []\n    for i, a in enumerate(nums):\n        if i and a == nums[i - 1]:\n            continue                          # skip duplicates\n        lo, hi = i + 1, len(nums) - 1\n        while lo < hi:\n            total = a + nums[lo] + nums[hi]\n            if total < 0: lo += 1\n            elif total > 0: hi -= 1\n            else:\n                out.append([a, nums[lo], nums[hi]])\n                lo += 1\n                while lo < hi and nums[lo] == nums[lo - 1]:\n                    lo += 1\n    return out` },
        { label: 'Group anagrams', language: 'python', code: `from collections import defaultdict\n\ndef group_anagrams(words):\n    groups = defaultdict(list)\n    for w in words:\n        groups["".join(sorted(w))].append(w)\n    return list(groups.values())` },
        { label: 'Minimum meeting rooms', language: 'python', code: `import heapq\n\ndef min_rooms(meetings):\n    ends = []                                 # when each busy room frees up\n    for start, end in sorted(meetings):\n        if ends and ends[0] <= start:\n            heapq.heapreplace(ends, end)      # reuse that room\n        else:\n            heapq.heappush(ends, end)\n    return len(ends)` },
        { label: 'Matrix moves', language: 'python', code: `rows, cols = len(grid), len(grid[0])\nfor dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n    nr, nc = r + dr, c + dc\n    if 0 <= nr < rows and 0 <= nc < cols:\n        visit(nr, nc)\n\nrotated = [list(row) for row in zip(*grid[::-1])]   # 90 degrees clockwise\ntransposed = [list(row) for row in zip(*grid)]` },
      ]
    },
    {
      title: 'Before You Say "Done"',
      items: [
        { label: 'Checklist', language: 'text', code: `[ ] Empty input, one item, two items\n[ ] All the same, already sorted, reversed\n[ ] Negative numbers, zero, very large numbers\n[ ] Duplicates\n[ ] Walk one small example through your code, line by line\n[ ] State the time and space complexity without being asked\n[ ] Say what you would improve with more time` },
      ]
    },
  ]
}

export default interviewPatterns

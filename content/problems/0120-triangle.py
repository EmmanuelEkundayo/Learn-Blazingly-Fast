"""
120. Triangle
level: medium
pattern: 2-D DP
tags: array, dynamic-programming
lessons: memoization-vs-tabulation
name: From the bottom up
task: Numbers form a triangle. Walk from the top to the bottom row, each time to one of the two numbers right below. Find the smallest sum of such a way.
idea: Start at the bottom. From any number, the best way down is the number itself plus the better of the two best ways below it.
eli5: Every step of a staircase has a sign: "from here it costs at least …". Write the signs from the bottom up, and the top one is the answer.
time: O(n²)
space: O(n)
brute: Try every way from the top. | O(2ⁿ) | O(n)
spot: A way through layers with few choices per step | From below, every number has both answers ready
trap: Always taking the smaller neighbour can be wrong | From the bottom you need no special cases at the edges
hint: If you knew the best sums for the row below, what would be the best sum for a number in this row? | One list is enough. Why can you overwrite it from left to right?
"""
def minimum_total(triangle):
    best = triangle[-1][:]  #_ triangle[-1][:] #: In the last row, the best way down is the number itself.
    for r in range(len(triangle) - 2, -1, -1):  #_ range(len(triangle) - 2, -1, -1)
        for c in range(r + 1):
            best[c] = triangle[r][c] + min(best[c], best[c + 1])  #_ min(best[c], best[c + 1]) #: From the {triangle[r][c]}, the better way down has the sum {best[c] - triangle[r][c]}. Together that is {best[c]}.
    return best[0]

# view: grid([line + [''] * (len(triangle) - len(line)) for line in triangle], hot=(r, c) if c is not None else None, seen=[(r + 1, c), (r + 1, c + 1)] if c is not None else None, dim=[(y, x) for y in range(len(triangle)) for x in range(y + 1, len(triangle))]), row(best, hot=c, seen=c + 1 if c is not None else None)
# demo: minimum_total([[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]])
# test: minimum_total([[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]) == 11
# test: minimum_total([[-10]]) == -10
# test: minimum_total([[1], [2, 3], [9, 9, 1]]) == 5

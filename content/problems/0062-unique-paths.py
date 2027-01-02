"""
62. Unique Paths
level: medium
pattern: 2-D DP
tags: matrix, math, dynamic-programming
lessons: memoization-vs-tabulation
task: A robot starts in the top left corner of a grid and moves only right or down. How many ways lead to the bottom right corner?
idea: Every cell is entered from above or from the left. So its number of ways is the sum of those two cells.
eli5: Streets in a city where you only walk south or east: the number of ways to a corner is what comes from the north plus what comes from the west.
time: O(rows · columns)
space: O(columns) if you keep one row
brute: Walk every way. | O(2ʳᵒʷˢ⁺ᶜᵒˡᵘᵐⁿˢ) | O(rows + columns)
spot: Count ways in a grid with limited moves | Each cell depends only on earlier ones
trap: The first row and the first column have exactly one way each | Do not mix up rows and columns when creating the table
hint: From which cells can the robot enter a given cell? | How many ways lead to a cell in the first row?
"""
def unique_paths(m, n):
    ways = [[1] * n for _ in range(m)]  #: Along the top and the left edge there is exactly one way: straight on.
    for r in range(1, m):
        for c in range(1, n):
            ways[r][c] = ways[r - 1][c] + ways[r][c - 1]  #_ ways[r - 1][c] + ways[r][c - 1] #: ({r}, {c}): {ways[r - 1][c]} ways from above plus {ways[r][c - 1]} from the left make {ways[r][c]}.
    return ways[-1][-1]  #_ ways[-1][-1]

# view: grid([[v if r is not None and (y == 0 or x == 0 or (y, x) <= (r, c)) or y == 0 or x == 0 else '' for x, v in enumerate(line)] for y, line in enumerate(ways)], hot=(r, c) if r is not None else None, via=[(r - 1, c), (r, c - 1)] if r is not None else None)
# demo: unique_paths(4, 5)
# test: unique_paths(3, 7) == 28
# test: unique_paths(3, 2) == 3
# test: unique_paths(1, 1) == 1
# test: unique_paths(10, 10) == 48620

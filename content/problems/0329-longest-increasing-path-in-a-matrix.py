"""
329. Longest Increasing Path in a Matrix
level: hard
pattern: 2-D DP
slug: longest-increasing-path-in-a-matrix
tags: matrix, depth-first-search, dynamic-programming
lessons: dp-on-graphs, memoization-vs-tabulation, dfs-graph
name: Search with memory
task: Find the length of the longest way through a grid that moves up, down, left or right and always to a larger number.
idea: The longest way from a cell is one more than the longest from its larger neighbours. Because numbers only grow, there are no circles, and every cell needs to be worked out just once.
eli5: Every mountain hut has a sign: "from here you can climb 4 more huts". To write your sign, read the signs of the higher huts next to you.
time: O(cells)
space: O(cells)
brute: Search afresh from every cell. | O(cells · 4ᴸ) | O(L)
spot: Longest way where you can never come back | The answer of a cell depends only on larger ones
trap: No visited marks are needed, since you cannot return to a smaller number | Save the result before you return it
hint: Which neighbours may you step to? | If you already know the best way from a neighbour, what is the best from here?
"""
def longest_path(grid):
    memo = {}
    def climb(r, c):
        if (r, c) in memo:  #_ (r, c) in memo
            return memo[r, c]
        best = 1
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < len(grid) and 0 <= x < len(grid[0]) and grid[y][x] > grid[r][c]:  #_ grid[y][x] > grid[r][c]
                best = max(best, 1 + climb(y, x))  #_ 1 + climb(y, x)
        memo[r, c] = best  #: From {grid[r][c]} at ({r}, {c}) the longest way up has {best} number{"s" if best > 1 else ""}. Write it down.
        return best
    return max(climb(r, c) for r in range(len(grid)) for c in range(len(grid[0])))

# view: grid(grid, hot=(r, c), done=memo), show(best=max(memo.values()))
# demo: longest_path([[9, 9, 4], [6, 6, 8], [2, 1, 1]])
# test: longest_path([[9, 9, 4], [6, 6, 8], [2, 1, 1]]) == 4
# test: longest_path([[3, 4, 5], [3, 2, 6], [2, 2, 1]]) == 4
# test: longest_path([[1]]) == 1

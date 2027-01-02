"""
63. Unique Paths II
level: medium
pattern: 2-D DP
tags: matrix, dynamic-programming
lessons: memoization-vs-tabulation
name: Count the ways into every cell
task: A robot walks from the top left to the bottom right corner of a grid and only moves right or down. Cells with a 1 are blocked. How many ways are there?
idea: You can enter a cell only from above or from the left. So its number of ways is the sum of both. A blocked cell has none.
eli5: At each crossing stands someone who counts how many ways lead there. They just ask the one above and the one to the left. Where the road is closed, the count is 0.
time: O(rows · columns)
space: O(columns)
brute: Follow every way. | O(2^(rows + columns)) | O(rows + columns)
spot: Count ways with few kinds of steps | Obstacles set a count to zero
trap: Behind an obstacle in the first row nothing can be reached | The start itself can be blocked
hint: From which cells can the robot enter a cell? | What is the count of a blocked cell, and what does that mean for the cells behind it?
"""
def unique_paths_with_obstacles(grid):
    ways = [1] + [0] * (len(grid[0]) - 1)  #_ [1] + [0]
    for r, line in enumerate(grid):
        for c, blocked in enumerate(line):
            if blocked:
                ways[c] = 0  #_ ways[c] = 0 #: ({r}, {c}) is blocked. No way goes through it.
            elif c:
                ways[c] += ways[c - 1]  #_ ways[c - 1] #: Into ({r}, {c}): {ways[c] - ways[c - 1]} from above and {ways[c - 1]} from the left, {ways[c]} in total.
            else:
                pass  #: {"Begin here. There is one way to be at the start." if r == 0 else f"({r}, {c}) lies at the edge. {ways[c]} way{'s lead' if ways[c] != 1 else ' leads'} here, from above."}
    return ways[-1]  #_ ways[-1]

# view: grid([['■' if b else trail((r, c), ways[c]).get((y, x), '') for x, b in enumerate(line)] for y, line in enumerate(grid)], hot=(r, c), via=[] if blocked else [p for p in ((r - 1, c), (r, c - 1)) if min(p) >= 0 and not grid[p[0]][p[1]]], done=list(trail()), bad=[(y, x) for y, line in enumerate(grid) for x, b in enumerate(line) if b]), row(ways, hot=c)
# demo: unique_paths_with_obstacles([[0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]])
# test: unique_paths_with_obstacles([[0, 0, 0], [0, 1, 0], [0, 0, 0]]) == 2
# test: unique_paths_with_obstacles([[0, 1], [0, 0]]) == 1
# test: unique_paths_with_obstacles([[1, 0]]) == 0
# test: unique_paths_with_obstacles([[0]]) == 1

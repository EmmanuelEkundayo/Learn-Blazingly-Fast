"""
994. Rotting Oranges
level: medium
pattern: Graphs
tags: matrix, breadth-first-search
lessons: breadth-first-search
name: BFS from many starts
task: In a grid, 2 is a rotten orange, 1 a fresh one and 0 an empty place. Every minute, fresh oranges next to a rotten one rot too. After how many minutes is no fresh one left? Return -1 if some never rot.
idea: All rotten oranges spread at the same time, so start a breadth-first search from all of them together. Each layer of the search is one minute.
eli5: Drop several stones into a pond at once. The rings spread at equal speed, and the last place they reach tells you how long it took.
time: O(cells)
space: O(cells)
brute: Go over the whole grid once per minute. | O(cells²) | O(1)
spot: Something spreads step by step from several places | You need the time or distance to the farthest cell
trap: Count the fresh oranges first, to notice those that are never reached | No fresh orange at all means 0 minutes
hint: What would change if there were only one rotten orange? | How do you keep the minutes apart in a queue?
"""
from collections import deque

def oranges_rotting(grid):
    queue, fresh, minutes = deque(), 0, 0
    for r, row in enumerate(grid):
        for c, v in enumerate(row):
            if v == 2:
                queue.append((r, c))  #_ queue.append((r, c))
            fresh += v == 1
    r = c = None  #: Minute 0: {len(queue)} rotten orange{"s" if len(queue) != 1 else ""} to start from, {fresh} fresh.
    while queue and fresh:
        minutes += 1  #_ minutes += 1
        for _ in range(len(queue)):  #_ len(queue)
            r, c = queue.popleft()
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= y < len(grid) and 0 <= x < len(grid[0]) and grid[y][x] == 1:
                    grid[y][x] = 2
                    fresh -= 1
                    queue.append((y, x))
        r = c = None  #: Minute {minutes}: {len(queue)} more orange{"s" if len(queue) != 1 else ""} rotted. {fresh} still fresh.
    return -1 if fresh else minutes  #_ -1 if fresh else minutes

# view: grid(grid, hot=list(queue), bad=[(a, b) for a, line in enumerate(grid) for b, v in enumerate(line) if v == 2 and (a, b) not in queue], done=[(a, b) for a, line in enumerate(grid) for b, v in enumerate(line) if v == 1]), show(minutes=minutes, fresh=fresh)
# demo: oranges_rotting([[2, 1, 1, 0], [1, 1, 0, 1], [0, 1, 1, 2]])
# demo: oranges_rotting([[2, 1, 1, 1, 1], [0, 1, 0, 0, 1], [0, 1, 1, 0, 1]])
# test: oranges_rotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]) == 4
# test: oranges_rotting([[2, 1, 1], [0, 1, 1], [1, 0, 1]]) == -1
# test: oranges_rotting([[0, 2]]) == 0

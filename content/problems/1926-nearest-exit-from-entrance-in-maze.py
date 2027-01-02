"""
1926. Nearest Exit from Entrance in Maze
level: medium
pattern: Graphs
tags: matrix, breadth-first-search
lessons: breadth-first-search
name: Spread like water
task: A maze has free cells and walls. You start on a free cell. Return the fewest steps to another free cell at the edge of the maze, or -1 if there is none.
idea: Spread out from the entrance in all directions at once. Breadth-first search meets the cells in order of distance, so the first one at the edge is the nearest exit.
eli5: Pour water into the maze. The hole where it comes out first is the nearest exit.
time: O(rows · columns)
space: O(rows · columns)
brute: Follow every possible way to its end. | O(3^cells) | O(cells)
spot: Shortest way in a grid, all steps equal | Several possible goals
trap: The entrance itself doesn't count as an exit | Mark a cell when you put it in the queue, not when you take it out
hint: Which search meets near cells before far ones? | How can you tell that a cell lies at the edge?
"""
from collections import deque

def nearest_exit(maze, entrance):
    rows, cols = len(maze), len(maze[0])
    steps, queue = {tuple(entrance): 0}, deque([tuple(entrance)])
    while queue:
        r, c = queue.popleft()
        if steps[r, c] and (r in (0, rows - 1) or c in (0, cols - 1)):  #_ r in (0, rows - 1) or c in (0, cols - 1)
            return steps[r, c]  #: ({r}, {c}) lies at the edge. The nearest exit is {steps[r, c]} steps away.
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < rows and 0 <= x < cols and maze[y][x] == "." and (y, x) not in steps:  #_ (y, x) not in steps
                steps[y, x] = steps[r, c] + 1  #_ steps[r, c] + 1
                queue.append((y, x))
        #: From ({r}, {c}), {steps[r, c]} step{"s" * (steps[r, c] != 1)} in, {"go on to " + ", ".join(str(p) for p in queue if steps[p] == steps[r, c] + 1 and abs(p[0] - r) + abs(p[1] - c) == 1) if any(steps[p] == steps[r, c] + 1 and abs(p[0] - r) + abs(p[1] - c) == 1 for p in queue) else "there is nothing new"}.
    return -1

# view: grid([['■' if v == '+' else steps.get((y, x)) for x, v in enumerate(line)] for y, line in enumerate(maze)], hot=(r, c), seen=list(queue), done=list(steps), dim=[(y, x) for y, line in enumerate(maze) for x, v in enumerate(line) if v == '+'])
# demo: nearest_exit([list("++++++"), list("+....+"), list("+.++.+"), list("+.+..."), list("++++++")], [1, 2])
# test: nearest_exit([list("++.+"), list("...+"), list("+++.")], [1, 2]) == 1
# test: nearest_exit([list("+++"), list("..."), list("+++")], [1, 0]) == 2
# test: nearest_exit([list(".+")], [0, 0]) == -1

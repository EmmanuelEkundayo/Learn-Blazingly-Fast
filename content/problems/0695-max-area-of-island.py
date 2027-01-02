"""
695. Max Area of Island
level: medium
pattern: Graphs
tags: matrix, depth-first-search
lessons: dfs-graph, union-find
name: Flood fill with a count
task: On a map of land (1) and water (0), find the size of the largest island, counted in cells.
idea: Flood fill again, but let the walk report a number: one for this cell plus whatever its four neighbours report.
eli5: Ask one islander to count everybody. They ask their neighbours, those ask theirs, and the sums travel back.
time: O(rows · columns)
space: O(rows · columns)
brute: Start a fresh search from every land cell without marking across searches. | O(cells²) | O(cells)
spot: Connected areas and a measurement of each | A recursive walk can return a value
trap: Set the cell to water before you visit its neighbours | The answer is 0 when there is no land
hint: How did you walk over an island in Number of Islands? | What could the walk return so that the sizes add up?
"""
def max_area(grid):
    def area(r, c):
        if not (0 <= r < len(grid) and 0 <= c < len(grid[0])) or grid[r][c] != 1:
            return 0  #_ 0
        grid[r][c] = 2  #: Count the cell ({r}, {c}) and ask its neighbours.
        return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1)  #_ 1 + area(r + 1, c)
    best = 0
    for i in range(len(grid)):
        for j in range(len(grid[0])):
            if grid[i][j] == 1:
                size = area(i, j)
                best = max(best, size)  #_ max(best, size) #: The island that starts at ({i}, {j}) has {size} cell{"s" if size > 1 else ""}. The largest so far: {best}.
    return best

# view: grid(grid, hot=(r, c) if r is not None else None, done=[(y, x) for y, line in enumerate(grid) for x, v in enumerate(line) if v == 2], seen=[(y, x) for y, line in enumerate(grid) for x, v in enumerate(line) if v == 1]), show(best=best)
# demo: max_area([[1, 1, 0, 0], [0, 0, 0, 1], [0, 1, 1, 1], [1, 0, 1, 0]])
# test: max_area([[0, 0, 1, 0], [0, 1, 1, 1], [0, 0, 0, 0], [1, 1, 0, 0]]) == 4
# test: max_area([[0, 0]]) == 0
# test: max_area([[1]]) == 1

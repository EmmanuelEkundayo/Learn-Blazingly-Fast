"""
200. Number of Islands
level: medium
pattern: Graphs
tags: matrix, depth-first-search, breadth-first-search, union-find
lessons: dfs-graph, breadth-first-search, union-find
name: Flood fill
task: A map consists of land (1) and water (0). Pieces of land that touch up, down, left or right belong together. Count the islands.
idea: Every time you meet land you have not visited, you have found a new island. Walk over all of it right away and mark it, so it is never counted again.
eli5: Fly over the sea with a bucket of paint. When you see an unpainted island, count one and paint all of it before you fly on.
time: O(rows · columns)
space: O(rows · columns)
brute: For every pair of land cells, check whether a way connects them. | O(cells²) | O(cells)
spot: Count connected areas in a grid | Each cell has to be handled only once
trap: Mark a cell when you reach it, not later, or it is visited several times | Diagonal neighbours do not count
hint: When do you know that you have found a new island? | How do you make sure the same island is not counted twice?
"""
def num_islands(grid):
    def sink(r, c):
        if not (0 <= r < len(grid) and 0 <= c < len(grid[0])) or grid[r][c] != "1":  #_ grid[r][c] != "1"
            return
        grid[r][c] = "#"  #_ "#" #: ({r}, {c}) belongs to island {count}. Mark it and look at its four neighbours.
        sink(r + 1, c)
        sink(r - 1, c)
        sink(r, c + 1)
        sink(r, c - 1)
    count = 0
    for i in range(len(grid)):
        for j in range(len(grid[0])):
            if grid[i][j] == "1":
                count += 1  #_ count += 1 #: ({i}, {j}) is land nobody has marked yet. That is island number {count}.
                sink(i, j)
    return count

# view: grid(grid, hot=(r, c) if r is not None else (i, j), done=[(y, x) for y, line in enumerate(grid) for x, v in enumerate(line) if v == '#'], seen=[(y, x) for y, line in enumerate(grid) for x, v in enumerate(line) if v == '1']), show(count=count)
# demo: num_islands([list("11000"), list("11001"), list("00100"), list("00011")])
# test: num_islands([list("11110"), list("11010"), list("11000"), list("00000")]) == 1
# test: num_islands([list("11000"), list("11000"), list("00100"), list("00011")]) == 3
# test: num_islands([["0"]]) == 0

"""
64. Minimum Path Sum
level: medium
pattern: 2-D DP
tags: matrix, dynamic-programming
lessons: memoization-vs-tabulation, dijkstra
task: Each cell of a grid has a price. Go from the top left to the bottom right, moving only right or down, and pay as little as possible.
idea: The cheapest way into a cell comes from the cheaper of the cells above and to the left. Add the price of the cell itself.
eli5: Every square charges an entry fee. Write in each square the least you can have spent to stand there, using only the squares above and beside it.
time: O(rows · columns)
space: O(1) when the grid may be overwritten
brute: Add up every way. | O(2ʳᵒʷˢ⁺ᶜᵒˡᵘᵐⁿˢ) | O(rows + columns)
spot: Cheapest way through a grid without going back | Each cell depends on two neighbours
trap: In the first row and column there is only one way in | If you could move in all directions, you would need Dijkstra
hint: Through which two cells can you arrive? | What about cells on the top or left edge?
"""
def min_path_sum(grid):
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if r == 0 and c == 0:
                continue
            above = grid[r - 1][c] if r else float("inf")  #_ grid[r - 1][c]
            left = grid[r][c - 1] if c else float("inf")
            fee = grid[r][c]
            grid[r][c] += min(above, left)  #_ min(above, left) #: ({r}, {c}) costs {fee}. {"Only the left way leads here" if r == 0 else "Only the way from above leads here" if c == 0 else f"From above {above}, from the left {left}"}, so at least {grid[r][c]}.
    return grid[-1][-1]

# view: grid(grid, hot=(r, c), via=[(r - 1, c) if above <= left else (r, c - 1)], done=[(y, x) for y in range(len(grid)) for x in range(len(grid[0])) if (y, x) < (r, c)])
# demo: min_path_sum([[1, 3, 1, 2], [1, 5, 1, 4], [4, 2, 1, 1]])
# test: min_path_sum([[1, 3, 1], [1, 5, 1], [4, 2, 1]]) == 7
# test: min_path_sum([[1, 2, 3], [4, 5, 6]]) == 12
# test: min_path_sum([[9]]) == 9

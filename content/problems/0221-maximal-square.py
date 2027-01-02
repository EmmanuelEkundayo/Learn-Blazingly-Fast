"""
221. Maximal Square
level: medium
pattern: 2-D DP
tags: matrix, dynamic-programming
lessons: memoization-vs-tabulation
task: In a grid of zeros and ones, find the largest square that contains only ones and return its area.
idea: Let each cell store the side of the largest square that ends there as its bottom right corner. It is one more than the smallest of its left, upper and diagonal neighbours.
eli5: To build a 3 by 3 tile, you need 2 by 2 tiles to the left, above and diagonally above. The smallest of them limits you.
time: O(rows · columns)
space: O(rows · columns), or one row
brute: Try every corner and every size. | O(rows · columns · side³) | O(1)
spot: Largest block of a fixed shape in a grid | A large square is made of overlapping smaller ones
trap: The answer is the area, side times side | Cells on the top and left edge can have side 1 at most
hint: If a cell is the lower right corner of a 3 by 3 square, what do you know about its neighbours? | Which of the three neighbours decides?
"""
def maximal_square(matrix):
    side, best = [[0] * len(matrix[0]) for _ in matrix], 0
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if matrix[r][c] == "1":
                near = (side[r - 1][c], side[r][c - 1], side[r - 1][c - 1]) if r and c else (0,)  #_ side[r - 1][c - 1]
                side[r][c] = 1 + min(near)  #_ 1 + min(near) #: ({r}, {c}) is a 1. {"The neighbours allow " + ", ".join(map(str, near)) if r and c else "On the edge nothing larger is possible"}, so its square has side {side[r][c]}.
                best = max(best, side[r][c])
    return best * best  #_ best * best

# view: grid([['·' if v == '0' else side[y][x] or 1 if (y, x) <= (r, c) else 1 for x, v in enumerate(line)] for y, line in enumerate(matrix)], hot=(r, c), via=[(r - 1, c), (r, c - 1), (r - 1, c - 1)] if r and c else None, done=[(y, x) for y in range(r - side[r][c] + 1, r + 1) for x in range(c - side[r][c] + 1, c + 1)] if not (r and c) else None), show(best=best)
# demo: maximal_square(["1011", "1111", "0111"])
# test: maximal_square(["10100", "10111", "11111", "10010"]) == 4
# test: maximal_square(["01", "10"]) == 1
# test: maximal_square(["0"]) == 0
# test: maximal_square(["111", "111", "111"]) == 9

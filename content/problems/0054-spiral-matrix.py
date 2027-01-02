"""
54. Spiral Matrix
level: medium
pattern: Math & Geometry
tags: matrix, simulation
lessons: two-pointers
task: Return the numbers of a grid in spiral order: along the top, down the right side, back along the bottom, up the left side, and so on inward.
idea: Keep four borders. After you have walked along one side, move that border inward by one. Stop when the borders cross.
eli5: Mow a lawn from the outside in. Each time you finish a side, the lawn that is left gets one strip narrower.
time: O(rows · columns)
space: O(1) besides the answer
brute: Mark visited cells and turn right whenever you hit one. | O(rows · columns) | O(rows · columns)
spot: Walk a grid layer by layer | The remaining area is always a rectangle
trap: With a single row or column left, check again before going back | Move the border right after using a side
hint: Which four numbers describe what is left of the grid? | What can go wrong with a grid that has one row?
"""
def spiral_order(matrix):
    top, bottom, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
    out = []
    while top <= bottom and left <= right:  #_ top <= bottom and left <= right
        out += [matrix[top][c] for c in range(left, right + 1)]  #: Along the top row {top}, from left to right.
        top += 1
        out += [matrix[r][right] for r in range(top, bottom + 1)]  #_ range(top, bottom + 1) #: Down the right column {right}.
        right -= 1
        if top <= bottom:  #_ top <= bottom
            out += [matrix[bottom][c] for c in range(right, left - 1, -1)]  #: Back along the bottom row {bottom}.
            bottom -= 1
        if left <= right:
            out += [matrix[r][left] for r in range(bottom, top - 1, -1)]  #: Up the left column {left}.
            left += 1
    return out

# view: grid(matrix, done=[(r, c) for r, line in enumerate(matrix) for c in range(len(line)) if not (top <= r <= bottom and left <= c <= right)] if left is not None else None), row(out)
# demo: spiral_order([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])
# test: spiral_order([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == [1, 2, 3, 6, 9, 8, 7, 4, 5]
# test: spiral_order([[1, 2, 3]]) == [1, 2, 3]
# test: spiral_order([[1], [2], [3]]) == [1, 2, 3]

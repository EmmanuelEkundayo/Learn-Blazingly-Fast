"""
48. Rotate Image
level: medium
pattern: Math & Geometry
tags: matrix
lessons: two-pointers
task: Turn a square grid of numbers by 90 degrees clockwise, in place.
idea: Two simple moves do it: mirror along the diagonal, so that rows become columns, then reverse every row.
eli5: Take a transparent photo, flip it over along its diagonal, then flip it from left to right. It has turned by a quarter.
time: O(n²)
space: O(1)
brute: Copy each number to its new place in a second grid. | O(n²) | O(n²)
spot: A grid is turned or mirrored in place | A complicated move can be split into simple ones
trap: When mirroring, only go through one half, or everything gets swapped back | Counterclockwise: reverse the columns instead of the rows
hint: Where does the first row end up? | What is still wrong after you swap rows and columns?
"""
def rotate(matrix):
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):  #_ r + 1, n
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]  #_ matrix[c][r], matrix[r][c] #: Mirror: swap ({r}, {c}) with ({c}, {r}).
    c = None  #: Rows have become columns. Now reverse every row.
    for r, line in enumerate(matrix):
        line.reverse()  #_ line.reverse() #: Row {r} reversed: {line}.
    return matrix

# view: grid(matrix, hot=[(r, c), (c, r)] if c is not None else [(r, k) for k in range(n)] if line else None, seen=[(k, k) for k in range(n)] if not line else None)
# demo: rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
# test: rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
# test: rotate([[1]]) == [[1]]
# test: rotate([[1, 2], [3, 4]]) == [[3, 1], [4, 2]]

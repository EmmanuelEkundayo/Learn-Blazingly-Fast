"""
73. Set Matrix Zeroes
level: medium
pattern: Math & Geometry
tags: matrix, hash-table
lessons: hash-table-internals
name: First row and column as notes
task: Wherever a grid contains a 0, set its whole row and its whole column to 0. Work in place with constant extra space.
idea: You need to note which rows and columns are affected, and the grid has room for that: its first row and first column. Just remember separately whether those two contained a zero themselves.
eli5: You have no paper, so you make marks on the edge of the board itself: a mark at the left means this row, a mark at the top means this column.
time: O(rows · columns)
space: O(1)
brute: Collect the affected rows and columns in two sets. | O(rows · columns) | O(rows + columns)
spot: Changes must not influence what you still have to read | The input can hold your notes
trap: Setting zeros at once while reading spreads them everywhere | Deal with the first row and column last
hint: What goes wrong if you write zeros while you are still searching? | Where in the grid could you store one note per row and per column?
"""
def set_zeroes(m):
    rows, cols = len(m), len(m[0])
    top, left = 0 in m[0], any(line[0] == 0 for line in m)  #_ 0 in m[0] #: Remember whether the first row ({top}) or the first column ({left}) has a zero of its own.
    for r in range(1, rows):
        for c in range(1, cols):
            if m[r][c] == 0:
                m[r][0] = m[0][c] = 0  #_ m[0][c] #: A zero at ({r}, {c}). Mark the start of row {r} and the top of column {c}.
    for r in range(1, rows):
        for c in range(1, cols):
            if m[r][0] == 0 or m[0][c] == 0:  #_ m[r][0] == 0 or m[0][c] == 0
                m[r][c] = 0
        done = r  #: Row {r}: clear every cell whose row or column is marked.
    if top:
        m[0] = [0] * cols
    if left:
        for line in m:
            line[0] = 0
    return m  #: Finally the first row and column, {"which need clearing too" if top or left else "which had no zeros of their own"}.

# view: grid(m, hot=(r, c) if r and not done else None, seen=[(y, 0) for y in range(1, rows) if m[y][0] == 0] + [(0, x) for x in range(1, cols) if m[0][x] == 0], done=[(y, x) for y in range(1, (done or 0) + 1) for x in range(1, cols) if m[y][x] == 0])
# demo: set_zeroes([[1, 2, 3, 4], [5, 0, 7, 8], [9, 1, 2, 0], [3, 4, 5, 6]])
# test: set_zeroes([[1, 1, 1], [1, 0, 1], [1, 1, 1]]) == [[1, 0, 1], [0, 0, 0], [1, 0, 1]]
# test: set_zeroes([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]) == [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]
# test: set_zeroes([[1, 0]]) == [[0, 0]]

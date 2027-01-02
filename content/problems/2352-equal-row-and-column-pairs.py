"""
2352. Equal Row and Column Pairs
level: medium
pattern: Arrays & Hashing
tags: matrix, hash-table
lessons: hash-table-internals
name: Count the rows, look up the columns
task: A grid has as many rows as columns. Count the pairs of a row and a column that hold the same numbers in the same order.
idea: Put all rows in a dictionary with their counts. Then read each column as a list and look up how many rows look like it.
eli5: Write every row on a card and sort the cards into a box. Then read each column and check how many cards say the same.
time: O(n²)
space: O(n²)
brute: Compare every row with every column. | O(n³) | O(1)
spot: Find equal lists quickly | A whole list can be a key
trap: The same row can appear more than once, so count them | In Python, a list can't be a key, but a tuple can
hint: How can you avoid comparing every column with every row? | What should the key be, and what the value?
"""
from collections import Counter

def equal_pairs(grid):
    rows = Counter(tuple(line) for line in grid)  #_ tuple(line) #: Put every row in a dictionary and count equal ones.
    pairs = 0
    for c, column in enumerate(zip(*grid)):  #_ zip(*grid)
        pairs += rows[column]  #_ rows[column] #: Column {c} reads {list(column)}. {f"{rows[column]} row{'s look' if rows[column] > 1 else ' looks'} the same" if rows[column] else "No row looks like that"}. Pairs so far: {pairs}.
    return pairs

# view: grid(grid, hot=[(r, c) for r in range(len(grid))] if c is not None else None, done=[(r, x) for r, line in enumerate(grid) for x in range(len(line)) if column and tuple(line) == column]), bag(rows, hot=column if column in (rows or {}) else None), show(pairs=pairs)
# demo: equal_pairs([[3, 1, 2, 2], [1, 4, 4, 5], [2, 4, 2, 2], [2, 4, 2, 2]])
# test: equal_pairs([[3, 2, 1], [1, 7, 6], [2, 7, 7]]) == 1
# test: equal_pairs([[3, 1, 2, 2], [1, 4, 4, 5], [2, 4, 2, 2], [2, 4, 2, 2]]) == 3
# test: equal_pairs([[13, 13], [13, 13]]) == 4

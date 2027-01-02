"""
118. Pascal's Triangle
level: easy
pattern: Math & Geometry
tags: array, dynamic-programming
lessons: memoization-vs-tabulation
task: Build the first rows of Pascal's triangle: every row begins and ends with 1, and every number in between is the sum of the two above it.
idea: Each row follows from the one before: put a 1 at both ends and add up neighbours in between.
eli5: Build a pyramid from number blocks. Each block shows the sum of the two blocks it stands between.
time: O(rows²)
space: O(1) besides the answer
brute: Compute every number from factorials. | O(rows³) | O(1)
spot: Each row can be derived from the last | Counts of combinations
trap: Row number i has i + 1 entries | The first row has no numbers in between
hint: How long is row number 4? | Which two numbers above belong to position j?
"""
def generate(count):
    rows = [[1]]  #: The top of the triangle is a single 1.
    for _ in range(count - 1):
        last = rows[-1]
        middle = [a + b for a, b in zip(last, last[1:])]  #_ zip(last, last[1:])
        rows.append([1, *middle, 1])  #_ 1, *middle, 1 #: Add the neighbours of {last}: {middle or "nothing"}. Put a 1 at both ends.
    return rows

# view: grid([[*line, *[''] * (count - len(line))] for line in rows], hot=[(len(rows) - 1, c) for c in range(len(rows[-1]))], seen=[(len(rows) - 2, c) for c in range(len(rows) - 1)])
# demo: generate(6)
# test: generate(5) == [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]
# test: generate(1) == [[1]]
# test: generate(30)[-1][15] == 77558760

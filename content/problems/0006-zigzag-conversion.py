"""
6. Zigzag Conversion
level: medium
pattern: Arrays & Hashing
tags: string, simulation
lessons: two-pointers
name: One list per row
slug: zigzag-conversion
task: Write a text in a zigzag over a number of rows: down, then diagonally up, then down again. Return what you read row by row.
idea: You never need the picture itself. Keep one text per row, and a direction that turns around at the top and at the bottom.
eli5: An elevator goes down and up again. At every floor it drops off one letter. In the end, read each floor's letters from top to bottom.
time: O(n)
space: O(n)
brute: Draw the whole zigzag into a table and read it. | O(n · rows) | O(n · rows)
spot: A position that bounces between two walls | The result is grouped by row
trap: With one row there is nothing to bounce between | Turn around at the first and last row, not one step later
hint: Which row does each letter belong to? | The row changes by 1 every time. When does the sign flip?
"""
def convert(s, rows):
    if rows == 1:  #_ rows == 1
        return s
    lines, row, step = [""] * rows, 0, 1
    for i, c in enumerate(s):
        lines[row] += c  #_ lines[row] += c #: "{c}" goes to row {row}.
        if row == 0:
            step = 1
        elif row == rows - 1:
            step = -1  #_ step = -1
        row += step
    return "".join(lines)  #: Read row by row: {" + ".join(lines)}.

# draw: def zigzag(s, n, rows):
# draw:     spots, r, c, step = [], 0, 0, 1
# draw:     for _ in range(n):
# draw:         spots.append((r, c))
# draw:         step = 1 if r == 0 else -1 if r == rows - 1 else step
# draw:         r, c = r + step, c + (step < 0)
# draw:     table = [[None] * (spots[-1][1] + 1) for _ in range(rows)]
# draw:     for (r, c), x in zip(spots, s):
# draw:         table[r][c] = x
# draw:     return table, spots
# view: grid(zigzag(s, len(s), rows)[0], hot=zigzag(s, i + 1, rows)[1][-1], done=zigzag(s, i + 1, rows)[1][:-1]), row(lines)
# demo: convert("ZIGZAGLINES", 3)
# test: convert("PAYPALISHIRING", 3) == "PAHNAPLSIIGYIR"
# test: convert("PAYPALISHIRING", 4) == "PINALSIGYAHRPI"
# test: convert("A", 1) == "A"
# test: convert("AB", 1) == "AB"

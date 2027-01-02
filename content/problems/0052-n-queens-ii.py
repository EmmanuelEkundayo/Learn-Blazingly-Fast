"""
52. N-Queens II
level: hard
pattern: Backtracking
tags: bit-manipulation, recursion
lessons: bitmask-dp, dfs-graph
name: Backtracking with bits
task: In how many ways can n queens stand on an n × n board so that none attacks another? Return only the number.
idea: Go row by row. Three numbers are enough to know which columns are attacked: one for the columns and two for the diagonals. Each bit is a column, and diagonals move by one bit per row.
eli5: Every queen throws three shadows on the next row: straight down and one step to each side. Put the next queen where no shadow falls.
time: O(n!)
space: O(n)
brute: Place the queens on all possible fields and check every pair. | O(n^n) | O(n)
spot: Count arrangements that must not conflict | The board is small, so a row fits in one number
trap: Shift the two diagonals in opposite directions | Cut off bits that leave the board
hint: A queen in column 2 attacks which columns of the next row? | If bits mark the attacked columns, how do you get the free ones?
"""
def total_n_queens(n):
    full = (1 << n) - 1  #_ (1 << n) - 1
    def place(columns, left, right):
        if columns == full:
            return 1  #: All {n} queens stand. That is one solution.
        count, free = 0, full & ~(columns | left | right)  #_ ~(columns | left | right)
        while free:
            queen = free & -free  #_ free & -free
            free -= queen  #: Row {bin(columns).count("1")}: put a queen in column {queen.bit_length() - 1}. {"Other free columns are left for later" if free else "No other column is free here"}.
            count += place(columns | queen, (left | queen) << 1, (right | queen) >> 1)  #_ (left | queen) << 1, (right | queen) >> 1
        return count
    return place(0, 0, 0)

# draw: def board(n, rows, depth):
# draw:     return [['♛' if r <= depth and rows.get(r) == 1 << c else '' for c in range(n)] for r in range(n)]
# view: grid(board(n, trail(bin(columns).count('1') if queen else None, queen), bin(columns).count('1') if queen else n), hot=(bin(columns).count('1'), queen.bit_length() - 1) if queen else None, done=[(r, q.bit_length() - 1) for r, q in trail().items() if r < (bin(columns).count('1') if queen else n)], dim=[(bin(columns).count('1'), c) for c in range(n) if queen and not (free | queen) >> c & 1])
# demo: total_n_queens(4)
# test: total_n_queens(4) == 2
# test: total_n_queens(1) == 1
# test: [total_n_queens(n) for n in (2, 3, 5, 6, 8)] == [0, 0, 10, 4, 92]

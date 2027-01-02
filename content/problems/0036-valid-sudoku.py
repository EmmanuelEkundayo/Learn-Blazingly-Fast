"""
36. Valid Sudoku
level: medium
pattern: Arrays & Hashing
tags: matrix, hash-table
lessons: hash-table-internals
task: A 9 by 9 sudoku board is partly filled in. Check that no row, no column and no 3 by 3 box contains the same digit twice. The board does not have to be solvable.
idea: One pass is enough if each filled cell reports three facts: this digit in this row, in this column, in this box. A fact that was already reported is a clash.
eli5: Every digit signs three guest lists when it sits down: one for the row, one for the column, one for the box. If its name is already on a list, somebody else is in its seat.
time: O(81), a fixed board
space: O(81)
brute: Check the nine rows, then the nine columns, then the nine boxes. | O(3 · 81) | O(9)
spot: The same item must be unique in several groups at once | You need an index for blocks of a grid
trap: The box number is r // 3 and c // 3, not r % 3 | Skip the empty cells, or "." counts as a duplicate
hint: Which three groups does a cell belong to? | How do you turn a row number from 0 to 8 into a block number from 0 to 2?
"""
def is_valid_sudoku(board):
    seen = set()  #: seen will hold facts such as "5 in row 0". Walk over the filled cells.
    for r in range(9):
        for c in range(9):
            d = board[r][c]
            if d == ".":
                continue
            facts = [("row", r, d), ("col", c, d), ("box", r // 3, c // 3, d)]  #_ r // 3, c // 3
            if any(f in seen for f in facts):  #_ f in seen
                return False  #: {d} at row {r}, column {c} repeats a fact: {" and ".join(f[0] for f in facts if f in seen)}. The board is invalid.
            seen.update(facts)  #: {d} is new in row {r}, in column {c} and in box ({r // 3}, {c // 3}).
    return True

# view: grid(board, hot=(r, c), done=[(i, j) for i in range(9) for j in range(9) if board[i][j] != '.' and (i, j) < (r or 0, c or 0)])
# demo: is_valid_sudoku(["53..7....", "6..19....", ".98....6.", "8...6...3", "....8....", ".........", ".........", ".........", "........."])
# test: is_valid_sudoku(["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"]) is True
# test: is_valid_sudoku(["83..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"]) is False
# test: is_valid_sudoku(["1........", ".1......."] + ["........."] * 7) is False
# test: is_valid_sudoku(["........."] * 9) is True

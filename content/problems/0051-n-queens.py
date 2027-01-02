"""
51. N-Queens
level: hard
pattern: Backtracking
tags: matrix, recursion
lessons: dfs-graph, bitmask-dp
task: Place n queens on an n by n chessboard so that no two attack each other along a row, a column or a diagonal. Return all solutions.
idea: Each row gets exactly one queen, so go row by row. Three sets tell you at once whether a column or one of the two diagonals is taken.
eli5: Seat one grumpy guest per row so that nobody can see another one straight ahead or diagonally. If a row has no good seat, ask the guest in the row before to move.
time: O(n!)
space: O(n)
brute: Try every set of n squares. | O(n²ⁿ) | O(n)
spot: Place things under rules, and a wrong choice shows up early | Conflicts can be looked up in O(1)
trap: Cells on one diagonal share r - c, on the other r + c | Remove the queen from all three sets when stepping back
hint: Why is one decision per row enough? | What do all cells on the same diagonal have in common?
"""
def solve_n_queens(n):
    out, queens = [], []
    cols, down, up = set(), set(), set()
    def place(r):
        if r == n:
            out.append(["." * c + "Q" + "." * (n - c - 1) for c in queens])  #: All {n} queens stand safely. That is solution number {len(out)}.
            return
        for c in range(n):
            if c in cols or r - c in down or r + c in up:  #_ r - c in down or r + c in up
                continue
            cols.add(c); down.add(r - c); up.add(r + c)
            queens.append(c)  #: Row {r}: column {c} is not attacked. Put a queen there.
            place(r + 1)  #_ r + 1
            queens.pop()
            cols.remove(c); down.remove(r - c); up.remove(r + c)
        gone = r  #: Row {r} has no other free square. Go back and move the queen above.
    place(0)
    return out

# view: grid([['♛' if r2 < len(queens) and queens[r2] == c2 else '' for c2 in range(n)] for r2 in range(n)], hot=(len(queens) - 1, queens[-1]) if queens else None, done=list(enumerate(queens[:-1])), dim=[(a, b) for a in range(len(queens), n) for b in range(n) if b in cols or a - b in down or a + b in up]), show(solutions=len(out))
# demo: solve_n_queens(4)
# test: sorted(solve_n_queens(4)) == [["..Q.", "Q...", "...Q", ".Q.."], [".Q..", "...Q", "Q...", "..Q."]]
# test: solve_n_queens(1) == [["Q"]]
# test: solve_n_queens(3) == []
# test: len(solve_n_queens(6)) == 4

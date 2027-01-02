"""
130. Surrounded Regions
level: medium
pattern: Graphs
tags: matrix, depth-first-search
lessons: dfs-graph, union-find
name: Start at the border
task: On a board of X and O, flip every group of connected O that is completely enclosed by X. Groups that touch the edge stay.
idea: It is hard to prove that a group is enclosed but easy to find the ones that are not: they can be reached from the edge. Mark those as safe and flip all the others.
eli5: The water comes in from the sides of the board and wets every O it can reach. Whatever stays dry was surrounded.
time: O(cells)
space: O(cells)
brute: For each group, search whether it touches the edge. | O(cells), with more bookkeeping | O(cells)
spot: The opposite question is easier to answer | The edge plays a special role
trap: Use a third letter for safe cells, and turn it back at the end | Only start from O cells on the edge
hint: Which O cells can never be flipped? | How do you find all cells connected to those?
"""
def solve(board):
    rows, cols = len(board), len(board[0])
    def save(r, c):
        if 0 <= r < rows and 0 <= c < cols and board[r][c] == "O":
            board[r][c] = "S"  #_ "S" #: ({r}, {c}) can be reached from the edge. It is safe.
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                save(y, x)
    for r in range(rows):
        for c in range(cols):
            if r in (0, rows - 1) or c in (0, cols - 1):  #_ c in (0, cols - 1)
                save(r, c)
    r = c = None  #: Every O that is left has no way to the edge.
    for y in range(rows):
        for x in range(cols):
            if board[y][x] == "O":
                board[y][x] = "X"  #: ({y}, {x}) is surrounded. Flip it.
            elif board[y][x] == "S":
                board[y][x] = "O"  #_ "O" #: ({y}, {x}) was safe. Turn it back into an O.
    return board

# view: grid(board, hot=(r, c) if r is not None else (y, x) if y is not None else None, done=[(a, b) for a, line in enumerate(board) for b, v in enumerate(line) if v == 'S'], seen=[(a, b) for a, line in enumerate(board) for b, v in enumerate(line) if v == 'O'])
# demo: solve([list("XXXX"), list("XOOX"), list("XXOX"), list("OOXX")])
# test: solve([list("XXXX"), list("XOOX"), list("XXOX"), list("XOXX")]) == [list("XXXX"), list("XXXX"), list("XXXX"), list("XOXX")]
# test: solve([["X"]]) == [["X"]]
# test: solve([list("OO"), list("OO")]) == [list("OO"), list("OO")]

"""
289. Game of Life
level: medium
pattern: Math & Geometry
tags: array, matrix, simulation, bit-manipulation
lessons: bitmask-dp
name: Keep two worlds in one cell
task: Cells in a grid live or are dead. A living cell stays alive with 2 or 3 living neighbours, and a dead one comes to life with exactly 3. Work out the next moment for all cells at once, in place.
idea: All cells change at the same moment, so the old state must stay readable. A number has room for both: the last bit is now, the bit before it is the next moment.
eli5: Everybody writes their new seat on the back of their card. Only when all are done does everybody turn the card over.
time: O(rows · columns)
space: O(1)
brute: Copy the grid and read from the copy. | O(rows · columns) | O(rows · columns)
spot: All cells change at once, each depending on its neighbours | In place, and a cell has bits to spare
trap: If you overwrite a cell, its neighbours count the wrong state | Don't count the cell itself as its own neighbour
hint: Why can't you write the new state straight into the grid? | Which values can hold "now" and "next" together?
"""
def game_of_life(board):
    rows, cols = len(board), len(board[0])
    for r in range(rows):
        for c in range(cols):
            around = [board[y][x] & 1 for y in range(max(0, r - 1), min(rows, r + 2)) for x in range(max(0, c - 1), min(cols, c + 2))]  #_ & 1
            alive = sum(around) - board[r][c]
            if alive == 3 or alive == 2 and board[r][c]:  #_ alive == 3
                board[r][c] |= 2  #: {alive} living neighbour{"s" * (alive != 1)}: this cell {"stays alive" if board[r][c] & 1 else "comes to life"}. Note that in its second bit.
            else:
                pass  #: {alive} living neighbour{"s" * (alive != 1)}: this cell {"dies" if board[r][c] else "stays dead"}.
    for r in range(rows):
        for c in range(cols):
            board[r][c] >>= 1  #_ board[r][c] >>= 1
    done = True  #: Every cell has decided. Now all of them switch to the next moment at once.
    return board

# view: grid([[v & 1 for v in line] for line in board], hot=(r, c) if not done else None, done=[(y, x) for y, line in enumerate(board) for x, v in enumerate(line) if (v & 2 or done and v)], seen=[(y, x) for y in range(r - 1, r + 2) for x in range(c - 1, c + 2) if not done and 0 <= y < rows and 0 <= x < cols])
# demo: game_of_life([[0, 1, 0], [0, 1, 0], [0, 1, 0]])
# test: game_of_life([[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]) == [[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]]
# test: game_of_life([[1, 1], [1, 0]]) == [[1, 1], [1, 1]]
# test: game_of_life([[1]]) == [[0]]

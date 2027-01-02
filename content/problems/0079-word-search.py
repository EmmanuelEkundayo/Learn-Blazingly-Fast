"""
79. Word Search
level: medium
pattern: Backtracking
tags: matrix, depth-first-search
lessons: dfs-graph
task: Can a word be spelled on a board of letters by moving up, down, left or right from cell to cell, without using a cell twice?
idea: Try every cell as the start. Follow the word letter by letter, mark used cells, and unmark them on the way back so that other ways can use them.
eli5: Follow breadcrumbs through a maze and put a stone on every tile you step on. If you get stuck, take the stones back as you return.
time: O(cells · 3ᴸ) for a word of length L
space: O(L)
brute: List every path of that length and compare it with the word. | O(cells · 4ᴸ) | O(L)
spot: Find one path in a grid with a condition at each step | A cell can be needed again by a different attempt
trap: Restore the letter after trying all directions | Check the letter before you step further
hint: Where can the word begin? | What must be undone when a path fails?
"""
def exist(board, word):
    def walk(r, c, i):
        if not (0 <= r < len(board) and 0 <= c < len(board[0])) or board[r][c] != word[i]:  #_ board[r][c] != word[i]
            return False
        path.append((r, c))  #: {word[i]} is at ({r}, {c}). {f"Look around it for {word[i + 1]}." if i + 1 < len(word) else "That was the last letter!"}
        if i == len(word) - 1:
            return True
        board[r][c] = "#"  #_ "#"
        if walk(r + 1, c, i + 1) or walk(r - 1, c, i + 1) or walk(r, c + 1, i + 1) or walk(r, c - 1, i + 1):
            return True
        board[r][c] = word[i]  #_ word[i]
        path.pop()  #: No neighbour of ({r}, {c}) goes on. Free the cell and step back.
        return False
    path = []
    return any(walk(r, c, 0) for r in range(len(board)) for c in range(len(board[0])))

# view: grid([[word[path.index((y, x))] if (y, x) in path else ch for x, ch in enumerate(line)] for y, line in enumerate(board)], done=path, hot=path[-1] if path else None), row(word, done=range(len(path)))
# demo: exist([list("ABCE"), list("SFCS"), list("ADEE")], "SEECF")
# test: exist([list("ABCE"), list("SFCS"), list("ADEE")], "ABCCED") is True
# test: exist([list("ABCE"), list("SFCS"), list("ADEE")], "SEE") is True
# test: exist([list("ABCE"), list("SFCS"), list("ADEE")], "ABCB") is False
# test: exist([["a"]], "a") is True

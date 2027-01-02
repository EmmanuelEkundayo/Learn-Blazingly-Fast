"""
212. Word Search II
level: hard
pattern: Tries
tags: trie, backtracking, matrix
lessons: trie, dfs-graph
name: Trie plus backtracking
task: Given a board of letters and a list of words, return all words that can be spelled by moving from cell to neighbouring cell, up, down, left or right, using no cell twice.
idea: Put all words into one prefix tree and walk over the board and the tree together. As soon as no word continues with the next letter, the way is given up for all words at once.
eli5: Instead of searching a maze once for every treasure, carry a combined map that shows at every step whether any treasure can still lie ahead.
time: O(cells · 3ᴸ) for words of length up to L
space: O(total number of letters)
brute: Search the whole board separately for every word. | O(words · cells · 3ᴸ) | O(L)
spot: Many words are searched on the same board | The search can stop early when no word has this beginning
trap: Put the letter back on the board when you step back | Remove a found word from the tree so that it is reported only once
hint: What do you gain if the words "oat" and "oath" are searched together? | When can you stop walking in some direction?
"""
def find_words(board, words):
    root = {}
    for word in words:
        node = root
        for ch in word:
            node = node.setdefault(ch, {})
        node["word"] = word  #_ word
    found = []
    def walk(r, c, node):
        ch = board[r][c]
        if ch not in node:  #_ ch not in node
            return
        node = node[ch]
        board[r][c] = "#"  #: "{ch}" at ({r}, {c}) continues a word. Mark the cell as used and go on.
        if "word" in node:
            found.append(node.pop("word"))  #: The word "{found[-1]}" ends here. Write it down.
        for x, y in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if 0 <= x < len(board) and 0 <= y < len(board[0]):
                walk(x, y, node)
        board[r][c] = ch  #_ ch #: Nothing more from ({r}, {c}). Put "{ch}" back.
    for r in range(len(board)):
        for c in range(len(board[0])):
            walk(r, c, root)
    return found

# view: grid(board, hot=(r, c), seen=[(a, b) for a in range(len(board)) for b in range(len(board[0])) if board[a][b] == '#']), row(words), row(found)
# demo: find_words([list("oat"), list("eth"), list("ikr")], ["oat", "oath", "eat", "hr"])
# test: sorted(find_words([list("oaan"), list("etae"), list("ihkr"), list("iflv")], ["oath", "pea", "eat", "rain"])) == ["eat", "oath"]
# test: find_words([list("ab"), list("cd")], ["abcb"]) == []
# test: find_words([list("a")], ["a"]) == ["a"]

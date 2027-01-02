"""
131. Palindrome Partitioning
level: medium
pattern: Backtracking
tags: string, dynamic-programming
lessons: palindrome-dp, dfs-graph
task: Cut a word into pieces so that every piece reads the same forwards and backwards. Return all ways to do it.
idea: Decide where the first piece ends. Only if it is a palindrome does it make sense to cut the rest, which is the same problem with a shorter word.
eli5: Cut a ribbon with a pattern so that each piece looks the same from both sides. Make a first good cut, then deal with the remaining ribbon.
time: O(n · 2ⁿ)
space: O(n)
brute: Try every set of cuts and check all pieces. | O(n · 2ⁿ) | O(n)
spot: All ways to split a sequence | Each piece can be checked on its own
trap: Undo the last piece before trying a longer one | The end of a slice is exclusive, so let it run up to n + 1
hint: Which pieces can come first? | What is left to solve after the first cut?
"""
def partition(s):
    out, pieces = [], []
    def cut(start):
        if start == len(s):
            out.append(pieces[:])  #: The whole word is cut: {" | ".join(pieces)}.
            return
        for end in range(start + 1, len(s) + 1):  #_ start + 1, len(s) + 1
            piece = s[start:end]
            if piece == piece[::-1]:  #_ piece[::-1]
                pieces.append(piece)  #: "{piece}" is a palindrome. Cut it off and go on behind it.
                cut(end)  #_ end
                pieces.pop()
            else:
                pass  #: "{piece}" is not a palindrome. Try a longer piece.
    cut(0)
    return out

# view: row(s, hot=range(start, end) if end else None, done=range(start or 0)), row(pieces), row(out)
# demo: partition("aaba")
# test: sorted(partition("aab")) == [["a", "a", "b"], ["aa", "b"]]
# test: partition("a") == [["a"]]
# test: sorted(partition("efe")) == [["e", "f", "e"], ["efe"]]

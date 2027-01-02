"""
139. Word Break
level: medium
pattern: 1-D DP
tags: string, dynamic-programming, trie
lessons: memoization-vs-tabulation, trie
task: Can a text be cut completely into words from a given list? Words may be used several times.
idea: The first i letters can be cut if some word ends exactly there and everything in front of it can be cut too. Work out the answer for every beginning of the text.
eli5: Cross a river on planks of fixed lengths. You can stand at a spot if a plank ends there and you could already stand where that plank begins.
time: O(n · words · length)
space: O(n)
brute: Try every word at the start and continue with the rest. | O(2ⁿ) | O(n)
spot: Split a sequence into allowed pieces | The same rest is reached in several ways
trap: Taking the longest word first can fail | The empty beginning counts as possible
hint: Suppose a word ends at position i. What must be true about the part before it? | In which order do you answer the question for the beginnings?
"""
def word_break(s, words):
    can = [True] + [False] * len(s)  #: can[i] says whether the first i letters can be cut. Zero letters always can.
    for i in range(1, len(s) + 1):
        for w in words:
            start = i - len(w)  #_ i - len(w)
            if start >= 0 and can[start] and s[start:i] == w:  #_ can[start]
                can[i] = True  #: "{w}" ends at {i}, and the first {start} letters can be cut. So the first {i} can too.
                break
        else:
            start = i  #: No word ends at {i} in a way that works.
    return can[-1]  #_ can[-1]

# view: row(s, hot=range(start, i) if i else None), row(can, i=i, done=[j for j, v in enumerate(can) if v])
# demo: word_break("catsand", ["cat", "cats", "and", "sand"])
# test: word_break("leetcode", ["leet", "code"]) is True
# test: word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]) is False
# test: word_break("aaaaaaa", ["aaaa", "aaa"]) is True
# test: word_break("a", ["b"]) is False

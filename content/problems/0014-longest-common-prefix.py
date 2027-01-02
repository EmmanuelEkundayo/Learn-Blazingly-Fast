"""
14. Longest Common Prefix
level: easy
pattern: Arrays & Hashing
tags: string
lessons: trie, string-hashing
task: Return the longest beginning that all the given words have in common. If they share nothing, return an empty string.
idea: Compare column by column instead of word by word. The first column where the letters differ, or where a word ends, is where the shared beginning stops.
eli5: Stack the words on top of each other and read downward. As long as a column shows one and the same letter you move on.
time: O(total number of letters)
space: O(1)
brute: Shorten the first word until every other word starts with it. | O(n · k²) | O(k)
spot: You compare the beginnings of many strings | The answer can be cut short by the first mismatch
trap: Use the shortest word as the limit, or you read past its end | One empty word makes the answer empty
hint: How many letters can the answer have at most? | What do you check before you accept the letter at position c?
"""
def longest_common_prefix(words):
    short = min(words, key=len)  #: The answer cannot be longer than the shortest word, "{short}".
    for c, ch in enumerate(short):
        if any(w[c] != ch for w in words):  #_ w[c] != ch
            return short[:c]  #_ :c #: Column {c} holds {" and ".join(sorted({w[c] for w in words}))}. They differ, so the prefix is "{short[:c]}".
        good = c  #: Every word has "{ch}" in column {c}.
    return short

# view: grid([list(w.ljust(max(map(len, words)))) for w in words], rows=words, hot=[(r, c) for r in range(len(words)) if c is not None], done=[(r, x) for r in range(len(words)) for x in range((good if good is not None else -1) + 1) if x != c])
# demo: longest_common_prefix(["flower", "flow", "flight"])
# test: longest_common_prefix(["flower", "flow", "flight"]) == "fl"
# test: longest_common_prefix(["dog", "racecar", "car"]) == ""
# test: longest_common_prefix(["same", "same"]) == "same"
# test: longest_common_prefix(["", "b"]) == ""

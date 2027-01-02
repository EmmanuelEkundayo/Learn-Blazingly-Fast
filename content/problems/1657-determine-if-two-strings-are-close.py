"""
1657. Determine if Two Strings Are Close
level: medium
pattern: Arrays & Hashing
tags: string, hash-table, sorting, counting
lessons: hash-table-internals, counting-sort
name: Same letters, same counts
task: You may swap any two letters of a word, and you may exchange two kinds of letters everywhere (all a become b, and all b become a). Can you turn one word into the other?
idea: Swapping makes the order meaningless. Exchanging makes it meaningless which letter has which count. Only two things remain: the set of letters and the sorted list of counts.
eli5: Two boxes of blocks are alike if they contain the same colours and the same pile sizes. Which colour has which pile doesn't matter.
time: O(n)
space: O(1), there are only 26 letters
brute: Try sequences of moves until the word appears. | O(n!) | O(n!)
spot: Ask what the allowed moves can never change | Order and names don't matter, counts do
trap: Both words must use exactly the same letters | Compare the counts sorted
hint: What stays the same if you may swap letters as you like? | And what stays the same if two letters exchange their roles?
"""
from collections import Counter

def close_strings(a, b):
    x, y = Counter(a), Counter(b)  #: Count the letters of both words. The order no longer matters.
    if set(x) != set(y):  #_ set(x) != set(y)
        return False  #: The words use different letters: {sorted(set(x) ^ set(y))} appears in only one of them. No move can change that.
    #: Both use the letters {", ".join(sorted(x))}.
    counts_x, counts_y = sorted(x.values()), sorted(y.values())  #_ sorted(x.values()), sorted(y.values()) #: Exchanging two letters swaps their counts, so only the sorted counts matter: {counts_x} and {counts_y}.
    return counts_x == counts_y  #_ counts_x == counts_y #: They are {"equal, so the words are close" if counts_x == counts_y else "different, so it can't be done"}.

# view: row(a), row(b), bag(x, label='counts of a'), bag(y, label='counts of b'), row(counts_x, label='sorted a'), row(counts_y, label='sorted b')
# demo: close_strings("cabbba", "abbccc")
# test: close_strings("abc", "bca") is True
# test: close_strings("a", "aa") is False
# test: close_strings("cabbba", "abbccc") is True
# test: close_strings("uau", "ssx") is False

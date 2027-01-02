"""
115. Distinct Subsequences
level: hard
pattern: 2-D DP
tags: string, dynamic-programming
lessons: longest-common-subsequence, edit-distance
task: In how many ways can you delete letters from a long word so that a given short word is left?
idea: At each letter of the long word you can always skip it. If it equals the current letter of the short word, you can also use it, and both counts add up.
eli5: Count how many ways you can underline the word "rabbit" in a longer text, letter by letter from left to right.
time: O(m · n)
space: O(m · n), or O(n) with one row
brute: Try to keep or delete every letter. | O(2ᵐ) | O(m)
spot: Count how often one sequence hides in another | Each letter is used or skipped
trap: An empty short word is found exactly once | When using one row, go from right to left
hint: If the last letters differ, which letter can you drop? | If they match, which two kinds of ways exist?
"""
def num_distinct(s, t):
    ways = [[1] + [0] * len(t) for _ in range(len(s) + 1)]  #: The empty word can be found in one way: delete everything. So the first column is 1.
    for i in range(1, len(s) + 1):
        for j in range(1, len(t) + 1):
            ways[i][j] = ways[i - 1][j]  #_ ways[i - 1][j]
            if s[i - 1] == t[j - 1]:
                ways[i][j] += ways[i - 1][j - 1]  #_ ways[i - 1][j - 1]
        same = [j for j in range(1, len(t) + 1) if s[i - 1] == t[j - 1]]  #: "{s[i - 1]}" {"equals letter " + " and ".join(map(str, same)) + " of the short word: add the ways from the upper left there" if same else "is not in the short word: copy the row above"}.
    return ways[-1][-1]

# view: grid(ways, rows=['', *s], cols=['', *t], hot=[(i, j) for j in same] if same else None, seen=[(i - 1, j - 1) for j in same] if same else None, done=[(len(s), len(t))] if i == len(s) else None)
# demo: num_distinct("babgbag", "bag")
# test: num_distinct("rabbbit", "rabbit") == 3
# test: num_distinct("babgbag", "bag") == 5
# test: num_distinct("a", "b") == 0

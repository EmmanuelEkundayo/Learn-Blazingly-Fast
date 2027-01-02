"""
1143. Longest Common Subsequence
level: medium
pattern: 2-D DP
tags: string, dynamic-programming
lessons: longest-common-subsequence, edit-distance
task: Delete letters from two words until both are the same. How many letters can be left at most?
idea: Compare the last letters of two beginnings. If they match, they belong to the answer and both words get shorter; if not, one of them can be dropped, so take the better of the two.
eli5: Two friends compare the order in which they saw the same films. The longest list of films both saw in the same order is what they have in common.
time: O(m · n)
space: O(m · n), or O(n) with one row
brute: Try all ways of deleting letters. | O(2ᵐ⁺ⁿ) | O(m)
spot: Two sequences are compared and gaps are allowed | Shorter beginnings of both words are the smaller problems
trap: On a match go diagonally, not up plus one | An extra row and column of zeros avoids special cases
hint: If both words end in the same letter, what can you do with it? | If they do not, which two smaller questions remain?
"""
def lcs(a, b):
    best = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]  #: best[i][j] is the answer for the first i letters of "{a}" and the first j of "{b}".
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                best[i][j] = best[i - 1][j - 1] + 1  #_ best[i - 1][j - 1] + 1 #: Both end in "{a[i - 1]}". Take it: one more than without these two letters, {best[i][j]}.
            else:
                best[i][j] = max(best[i - 1][j], best[i][j - 1])  #_ max(best[i - 1][j], best[i][j - 1]) #: "{a[i - 1]}" and "{b[j - 1]}" differ. Drop one of them and keep the better result, {best[i][j]}.
    return best[-1][-1]

# view: grid(best, rows=['', *a], cols=['', *b], hot=(i, j), via=[(i - 1, j - 1)] if i and a[i - 1] == b[j - 1] else [(i - 1, j), (i, j - 1)] if i else None)
# demo: lcs("bird", "brid")
# test: lcs("abcde", "ace") == 3
# test: lcs("abc", "abc") == 3
# test: lcs("abc", "def") == 0
# test: lcs("bsbininm", "jmjkbkjkv") == 1

"""
97. Interleaving String
level: medium
pattern: 2-D DP
tags: string, dynamic-programming
lessons: longest-common-subsequence
task: Can a third word be formed by mixing two words like two decks of cards, so that the letters of each keep their order?
idea: With i letters used from the first word and j from the second, you must be at letter i + j of the third. That point can be reached if the last letter came from one of the two words.
eli5: Two lines of children merge into one. At every moment you only need to know how many have come from each line.
time: O(m · n)
space: O(m · n), or O(n) with one row
brute: At every letter try both words. | O(2ᵐ⁺ⁿ) | O(m + n)
spot: Two sequences are merged into a third | A state is described by two positions
trap: The lengths must add up first | Taking greedily from the first word fails when both offer the same letter
hint: If you used 2 letters from a and 3 from b, which letter of c comes next? | From which two states can you reach (i, j)?
"""
def is_interleave(a, b, c):
    if len(a) + len(b) != len(c):  #_ len(a) + len(b) != len(c)
        return False
    ok = [[False] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        for j in range(len(b) + 1):
            from_a = i > 0 and ok[i - 1][j] and a[i - 1] == c[i + j - 1]  #_ a[i - 1] == c[i + j - 1]
            from_b = j > 0 and ok[i][j - 1] and b[j - 1] == c[i + j - 1]
            ok[i][j] = i + j == 0 or from_a or from_b  #_ from_a or from_b #: {i} from "{a}" and {j} from "{b}" {"make" if ok[i][j] else "do not make"} "{c[:i + j]}"{" (nothing used yet)" if i + j == 0 else ""}.
    return ok[-1][-1]

# view: grid([['✓' if v else '·' if i is not None and (y, x) <= (i, j) else '' for x, v in enumerate(line)] for y, line in enumerate(ok)], rows=['', *a], cols=['', *b], hot=(i, j), via=[p for p, f in (((i - 1, j), from_a), ((i, j - 1), from_b)) if f], done=[(y, x) for y, line in enumerate(ok) for x, v in enumerate(line) if v]), row(c, seen=range(i + j))
# demo: is_interleave("aab", "axy", "aaxaby")
# test: is_interleave("aabcc", "dbbca", "aadbbcbcac") is True
# test: is_interleave("aabcc", "dbbca", "aadbbbaccc") is False
# test: is_interleave("", "", "") is True
# test: is_interleave("a", "", "aa") is False

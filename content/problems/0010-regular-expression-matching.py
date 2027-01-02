"""
10. Regular Expression Matching
level: hard
pattern: 2-D DP
tags: string, recursion, dynamic-programming
lessons: memoization-vs-tabulation, kmp
task: Check whether a pattern fits a whole text. A dot stands for any letter, and a star means "the letter before me, any number of times, also zero".
idea: If the next pattern letter has a star, there are two choices: skip the pair, or use it for one letter and stay on it. Without a star the letters must match and both move on.
eli5: Follow instructions like "step on as many blue tiles as you like". At each tile you decide: take another one, or go on to the next instruction.
time: O(m · n) with memory
space: O(m · n)
brute: The same search without remembering results. | exponential | O(m + n)
spot: A pattern with repetition | A few choices per step, and the same positions come up again
trap: The star belongs to the letter before it, so always look one ahead | The pattern can go on when the text is over: "a*" fits an empty text
hint: What do you check first: the current letter, or whether a star follows it? | Which two ways are there to treat "a*"?
"""
def is_match(text, pattern):
    memo = {}
    def fits(i, j):
        if (i, j) in memo:
            return memo[i, j]
        if j == len(pattern):
            return i == len(text)  #_ i == len(text)
        same = i < len(text) and pattern[j] in (text[i], ".")  #_ text[i], "."
        if pattern[j + 1:j + 2] == "*":
            note = None  #: "{pattern[j]}*" against "{text[i:] or "nothing"}": skip the pair{", or use it for " + text[i] if same else ""}.
            memo[i, j] = fits(i, j + 2) or (same and fits(i + 1, j))  #_ fits(i + 1, j)
        else:
            note = None  #: "{pattern[j]}" against "{text[i:i + 1] or "nothing"}": {"they match, go on." if same else "no match, go back."}
            memo[i, j] = same and fits(i + 1, j + 1)
        return memo[i, j]
    return fits(0, 0)

# view: row(text, i=i), row(pattern, j=j)
# demo: is_match("aab", "c*a*b")
# test: is_match("aa", "a") is False
# test: is_match("aa", "a*") is True
# test: is_match("ab", ".*") is True
# test: is_match("mississippi", "mis*is*p*.") is False
# test: is_match("", "a*b*") is True

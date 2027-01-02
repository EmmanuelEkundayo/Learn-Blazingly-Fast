"""
392. Is Subsequence
level: easy
pattern: Two Pointers
tags: string, dynamic-programming
lessons: two-pointers, longest-common-subsequence
task: Decide whether a short word can be found inside a long text by deleting letters from the text, without changing the order.
idea: Match greedily. Taking the earliest place for each letter leaves the most text for the letters after it, so it can never hurt.
eli5: Listen for the words of a secret phrase in a long speech. Tick off the first one as soon as you hear it, then wait for the second.
time: O(length of the text)
space: O(1)
brute: Try for each letter of the text to use it or skip it. | O(2ⁿ) | O(n)
spot: Order matters but gaps are allowed | The earliest match is always at least as good as a later one
trap: The empty word is a subsequence of everything | For many queries on one text, store the positions of each letter and use binary search
hint: If the next letter you need is right here, is there ever a reason to wait? | When do you know the answer is yes?
"""
def is_subsequence(s, t):
    i = 0  #: We are waiting for "{s[0] if s else ""}", the first letter of the word.
    for j, ch in enumerate(t):
        if i < len(s) and ch == s[i]:  #_ ch == s[i]
            i += 1  #_ i += 1 #: There is "{ch}". {"Now wait for " + repr(s[i]) + "." if i < len(s) else "That was the last letter."}
        else:
            pass  #: "{ch}" is not what we are waiting for. Skip it.
    return i == len(s)

# view: row(s, i=i, done=range(i)), row(t, j=j, dim=range(j or 0))
# demo: is_subsequence("ace", "abcde")
# test: is_subsequence("abc", "ahbgdc") is True
# test: is_subsequence("axc", "ahbgdc") is False
# test: is_subsequence("", "ahbgdc") is True

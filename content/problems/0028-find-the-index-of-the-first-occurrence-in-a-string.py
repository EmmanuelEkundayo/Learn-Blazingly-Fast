"""
28. Find the Index of the First Occurrence in a String
level: easy
pattern: Two Pointers
tags: string, string-matching, kmp
lessons: kmp, z-algorithm, rabin-karp
name: KMP
task: Find the first position where a word appears inside a text, or return -1 if it never does.
idea: After a mismatch you already know the letters you just read. A small table says how much of them is also a beginning of the word, so you never step back in the text.
eli5: You sing along and get one word wrong. You don't start the whole song again, because the last words you sang were also how the chorus begins.
time: O(n + m) for a text of n and a word of m letters
space: O(m)
brute: Try every position and compare letter by letter. | O(n · m) | O(1)
spot: Search for a fixed pattern in a long text | The pattern repeats its own beginning
trap: After a mismatch, fall back until it fits or nothing is left, not just once | The table is about the word alone, not about the text
hint: You have matched "abab" and the next letter is wrong. Which part of "abab" could still be the beginning of a match? | Store for every position the longest beginning that is also an ending.
"""
def str_str(text, word):
    back, k = [0] * len(word), 0
    for j in range(1, len(word)):
        while k and word[j] != word[k]:
            k = back[k - 1]
        k += word[j] == word[k]
        back[j] = k  #: "{word[:j + 1]}" ends with {f'"{word[:k]}", which is also how it begins' if k else "nothing it also begins with"}. Note {k}.
    k = 0
    for i, c in enumerate(text):
        while k and c != word[k]:  #_ c != word[k]
            k = back[k - 1]  #_ back[k - 1] #: "{c}" does not fit. Of the matched letters, {f'"{word[:k]}" still counts' if k else "nothing is of use"}.
        if c == word[k]:
            k += 1  #: "{c}" fits. {k} of {len(word)} letters match.
        if k == len(word):
            return i - k + 1  #_ i - k + 1 #: The whole word matches. It starts at {i} - {k} + 1 = {i - k + 1}.
    return -1

# view: row(text, i=i, done=range(i - k + 1, i + 1) if i is not None else None), row(word, k=k), row(back, j=j if i is None else None, seen=k - 1 if i is not None and k else None)
# demo: str_str("abababcab", "ababc")
# test: str_str("sadbutsad", "sad") == 0
# test: str_str("leetcode", "leeto") == -1
# test: str_str("mississippi", "issip") == 4
# test: str_str("aaab", "ab") == 2

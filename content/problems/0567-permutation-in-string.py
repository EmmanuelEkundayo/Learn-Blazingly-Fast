"""
567. Permutation in String
level: medium
pattern: Sliding Window
tags: string, hash-table
lessons: sliding-window, rabin-karp
name: Window of fixed size
task: Decide whether a text contains some rearrangement of a given word as one unbroken piece.
idea: A rearrangement has the same letter counts, so slide a window of the word's length over the text. Each move changes two counts: one letter enters, one leaves.
eli5: Slide a picture frame as wide as the word along the text. You only check which letter came in on the right and which fell out on the left.
time: O(n)
space: O(1) for 26 letters
brute: Sort every piece of that length and compare. | O(n · k log k) | O(k)
spot: The stretch you look for has a known length | Order inside the stretch does not matter
trap: Delete a count when it reaches zero, or equal windows compare as different | The letter that leaves is at right - k, not right - k + 1
hint: What do all rearrangements of a word have in common? | When the window moves one step, which two counts change?
"""
def check_inclusion(word, text):
    need, have, k = {}, {}, len(word)
    for ch in word:
        need[ch] = need.get(ch, 0) + 1
    for right, ch in enumerate(text):
        have[ch] = have.get(ch, 0) + 1  #: "{ch}" enters the window.
        if right >= k:
            out = text[right - k]  #_ right - k
            have[out] -= 1  #: The window is {k} wide, so "{out}" leaves.
            if have[out] == 0:
                del have[out]
        if have == need:  #_ have == need
            return True  #: The counts are equal: "{text[right - k + 1:right + 1]}" is a rearrangement of "{word}".
    return False

# view: row(text, hot=right, seen=range(max(0, right - k + 1), right)), bag(need), bag(have, hot=ch)
# demo: check_inclusion("aab", "abbaca")
# demo: check_inclusion("aab", "cbaab")
# test: check_inclusion("ab", "eidbaooo") is True
# test: check_inclusion("ab", "eidboaoo") is False
# test: check_inclusion("adc", "dcda") is True
# test: check_inclusion("abc", "ab") is False

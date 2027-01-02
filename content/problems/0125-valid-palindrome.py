"""
125. Valid Palindrome
level: easy
pattern: Two Pointers
tags: string
lessons: two-pointers, palindrome-dp
task: Decide whether a sentence reads the same forwards and backwards when you ignore capitals and everything that is not a letter or a digit.
idea: Compare the two ends and walk inward. A palindrome only needs the outer pair to match at every step, so no reversed copy is needed.
eli5: Two friends read a sentence aloud, one from each end, skipping spaces and commas. If they always say the same letter, it is a palindrome.
time: O(n)
space: O(1)
brute: Clean the text, reverse it and compare. | O(n) | O(n)
spot: Both ends of something must mirror each other | You want to avoid building a copy
trap: Skip characters with the check left < right, or a string of only commas runs off the end | Lowercase both sides before comparing
hint: Which two characters have to be equal first? | What do you do when one of them is a comma?
"""
def is_palindrome(s):
    left, right = 0, len(s) - 1  #: Start with one pointer at each end.
    while left < right:
        if not s[left].isalnum():
            left += 1  #: That was not a letter or digit, so left skips it.
        elif not s[right].isalnum():
            right -= 1  #_ right -= 1 #: That was not a letter or digit, so right skips it.
        elif s[left].lower() != s[right].lower():  #_ s[left].lower() != s[right].lower()
            return False  #: {s[left]} and {s[right]} differ. Not a palindrome.
        else:
            left, right = left + 1, right - 1  #: {s[left - 1]} and {s[right + 1]} match. Both pointers move inward.
    return True  #: The pointers met and every pair matched.

# view: row(s, left=left, right=right, done=[j for j in range(len(s)) if j < left or j > right])
# demo: is_palindrome("Was it a saw?")
# test: is_palindrome("A man, a plan, a canal: Panama") is True
# test: is_palindrome("race a car") is False
# test: is_palindrome(" ") is True
# test: is_palindrome("0P") is False

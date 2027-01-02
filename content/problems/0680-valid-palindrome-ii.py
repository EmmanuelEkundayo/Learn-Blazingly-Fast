"""
680. Valid Palindrome II
level: easy
pattern: Two Pointers
tags: string, greedy
lessons: two-pointers, palindrome-dp
task: Decide whether a word is a palindrome, or becomes one when you delete at most one letter.
idea: Walk inward while the ends match. At the first mismatch one of these two letters has to go, so check the two remaining middles and nothing else.
eli5: Two people read a word from both ends. The first time they disagree, one of them may skip a letter, once. If either version works out, it is fine.
time: O(n)
space: O(1)
brute: Delete each letter in turn and test the rest. | O(n²) | O(n)
spot: A strict rule comes with a small allowance, such as one mistake | The first conflict leaves only a few choices
trap: Try both deletions; choosing by looking at the next letter only can be wrong | After one deletion the rest must be a strict palindrome
hint: While the ends match, do you gain anything by deleting? | At a mismatch, which letters could be the one to delete?
"""
def valid_palindrome(s):
    def mirrors(i, j):
        while i < j:
            if s[i] != s[j]:
                return False  #: {s[i]} and {s[j]} differ here too, so this choice fails.
            i, j = i + 1, j - 1  #: {s[i - 1]} = {s[j + 1]}: this choice still works.
        return True

    left, right = 0, len(s) - 1
    while left < right and s[left] == s[right]:
        left, right = left + 1, right - 1  #: {s[left - 1]} = {s[right + 1]}. Move inward.
    i = j = None  #: {"First conflict: " + s[left] + " against " + s[right] + ". One of them has to go." if left < right else "No conflict at all."}
    return mirrors(left + 1, right) or mirrors(left, right - 1)  #_ mirrors(left, right - 1)

# view: row(s, left=left, right=right, i=i, j=j, done=[k for k in range(len(s)) if k < left or k > right])
# demo: valid_palindrome("abcdeca")
# test: valid_palindrome("aba") is True
# test: valid_palindrome("abca") is True
# test: valid_palindrome("abc") is False
# test: valid_palindrome("cupuufxoohdfpgjdmysgvhmvffcnqxjjxqncffvmhvgsymdjgpfdhooxfuupucu") is True

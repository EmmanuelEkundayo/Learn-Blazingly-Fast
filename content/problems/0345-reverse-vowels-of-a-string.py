"""
345. Reverse Vowels of a String
level: easy
pattern: Two Pointers
tags: string
lessons: two-pointers
name: Meet in the middle
task: Reverse the order of the vowels in a word. All other letters stay where they are.
idea: Let one pointer come from the left and one from the right. Each walks on until it stands on a vowel. Then swap the two.
eli5: Two people walk towards each other along a shelf. Each stops at a red book. When both hold one, they swap them and go on.
time: O(n)
space: O(n), because Python texts can't be changed
brute: Collect all vowels, then put them back in reverse order. | O(n) | O(n)
spot: Reverse only some of the items | Pairs from the outside to the inside
trap: Capital letters are vowels too | Move both pointers after a swap
hint: Which two vowels have to swap first? | What should a pointer do when it stands on another letter?
"""
def reverse_vowels(s):
    s, a, b = list(s), 0, len(s) - 1
    while a < b:
        if s[a] not in "aeiouAEIOU":
            a += 1  #: "{s[a - 1]}" is not a vowel. The left pointer moves on.
        elif s[b] not in "aeiouAEIOU":
            b -= 1  #_ b -= 1 #: "{s[b + 1]}" is not a vowel. The right pointer moves on.
        else:
            s[a], s[b] = s[b], s[a]  #_ s[b], s[a] #: Two vowels: swap "{s[b]}" and "{s[a]}".
            a, b = a + 1, b - 1  #_ a + 1, b - 1
    return "".join(s)

# view: row(s, a=a, b=b)
# demo: reverse_vowels("notebook")
# test: reverse_vowels("IceCreAm") == "AceCreIm"
# test: reverse_vowels("leetcode") == "leotcede"
# test: reverse_vowels("xyz") == "xyz"

"""
5. Longest Palindromic Substring
level: medium
pattern: 1-D DP
tags: string, two-pointers
lessons: manachers, palindrome-dp
name: Grow from the middle
task: Find the longest unbroken piece of a text that reads the same in both directions.
idea: Every palindrome has a middle, either a letter or a gap between two letters. Try each middle and grow outward for as long as both sides agree.
eli5: Drop a pebble into the word at some letter. The ring grows as long as the letters on both sides are the same. Try every spot and keep the widest ring.
time: O(n²)
space: O(1)
brute: Test every piece of the text. | O(n³) | O(1)
spot: A property that grows from the inside out | If the outside matches and the inside is fine, the whole is fine
trap: Palindromes with an even length have their middle between two letters | The pointers end one step too far out
hint: How many middles does a word of n letters have? | If you know that "ana" is a palindrome, what do you have to check for "banab"?
"""
def longest_palindrome(s):
    best = ""
    for mid in range(len(s)):
        for left, right in ((mid, mid), (mid, mid + 1)):  #_ mid, mid + 1
            while left >= 0 and right < len(s) and s[left] == s[right]:  #_ s[left] == s[right]
                left, right = left - 1, right + 1
            piece = s[left + 1:right]  #_ left + 1:right
            if len(piece) > len(best):
                best = piece  #: Growing around position {mid} gives "{piece}". That is the longest so far.
        done = mid  #: Every ring around position {mid} has been tried. The best is "{best}".
    return best

# view: row(s, mid=mid, seen=range(left + 1, right) if left is not None else None), show(best=best)
# demo: longest_palindrome("cabbad")
# test: longest_palindrome("babad") in ("bab", "aba")
# test: longest_palindrome("cbbd") == "bb"
# test: longest_palindrome("a") == "a"
# test: longest_palindrome("forgeeksskeegfor") == "geeksskeeg"

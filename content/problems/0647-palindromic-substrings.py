"""
647. Palindromic Substrings
level: medium
pattern: 1-D DP
tags: string, two-pointers
lessons: manachers, palindrome-dp
name: Grow from the middle
task: Count all unbroken pieces of a text that are palindromes. Equal pieces at different places count separately.
idea: Grow outward from each of the 2n - 1 middles. Every step that still matches is one more palindrome.
eli5: Each ring that spreads from a pebble counts as one. Count all rings from all pebbles.
time: O(n²)
space: O(1)
brute: Test every piece. | O(n³) | O(1)
spot: Count pieces with a symmetric property | Larger solutions contain smaller ones in the middle
trap: Every single letter is a palindrome | Do not forget the middles between two letters
hint: How many palindromes have their middle at a given letter? | What does each successful step outward tell you?
"""
def count_substrings(s):
    count = 0
    for mid in range(len(s)):
        for left, right in ((mid, mid), (mid, mid + 1)):  #_ mid, mid + 1
            while left >= 0 and right < len(s) and s[left] == s[right]:
                count += 1  #_ count += 1 #: "{s[left:right + 1]}" is a palindrome around {"letter" if (left + right) % 2 == 0 else "the gap after"} {mid}. That makes {count}.
                left, right = left - 1, right + 1  #_ left - 1, right + 1
    return count

# view: row(s, left=left, right=right, seen=range(left, right + 1)), show(count=count)
# demo: count_substrings("abbab")
# test: count_substrings("abc") == 3
# test: count_substrings("aaa") == 6
# test: count_substrings("racecar") == 10

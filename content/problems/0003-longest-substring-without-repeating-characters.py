"""
3. Longest Substring Without Repeating Characters
level: medium
pattern: Sliding Window
tags: string, hash-table
lessons: sliding-window, hash-table-internals
task: Find the length of the longest stretch of a text in which no character appears twice.
idea: Keep a window without repeats. When the new character is already inside, jump the left edge to just behind its previous position; everything before that is useless anyway.
eli5: Walk through a crowd collecting people with different names. When a second Anna joins, everybody up to and including the first Anna has to leave.
time: O(n)
space: O(size of the alphabet)
brute: Check every stretch for repeats. | O(n³) | O(n)
spot: Longest or shortest stretch that satisfies a rule | If a stretch breaks the rule, every longer one around it does too
trap: The stored position may lie left of the window; never move the left edge backwards | The length is right - left + 1
hint: When the window breaks the rule, which characters can you safely drop? | What could you store so that the left edge jumps instead of stepping?
"""
def longest_unique(s):
    last, left, best = {}, 0, 0  #: last will hold the latest position of every character.
    for right, ch in enumerate(s):
        if last.get(ch, -1) >= left:
            left = last[ch] + 1  #_ last[ch] + 1 #: "{ch}" is already in the window, at position {last[ch]}. Jump the left edge to {left}.
        last[ch] = right
        best = max(best, right - left + 1)  #_ right - left + 1 #: The window "{s[left:right + 1]}" has no repeats. Longest so far: {best}.
    return best

# view: row(s, left=left, right=right, seen=range(left, (right if right is not None else -1) + 1)), bag(last, hot=ch), show(best=best)
# demo: longest_unique("abcbad")
# test: longest_unique("abcabcbb") == 3
# test: longest_unique("bbbbb") == 1
# test: longest_unique("pwwkew") == 3
# test: longest_unique("abba") == 2
# test: longest_unique("") == 0

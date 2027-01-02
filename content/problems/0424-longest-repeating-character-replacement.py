"""
424. Longest Repeating Character Replacement
level: medium
pattern: Sliding Window
tags: string, hash-table
lessons: sliding-window
task: In a text of capital letters you may change at most k letters into any other. What is the longest stretch of one repeated letter you can get?
idea: A window can be made uniform if its length minus its most common letter is at most k. Grow it to the right, and slide the left edge along when that stops being true.
eli5: You have k pots of paint and a fence in several colours. Find the longest piece you can make one colour: keep the most common colour and repaint the rest.
time: O(n)
space: O(1) for 26 letters
brute: Check for every stretch how many letters need changing. | O(n²) | O(1)
spot: At most k changes, flips or exceptions are allowed inside a stretch | The cost of a window follows from simple counts
trap: The count that matters is the most common letter in the window, not the newest one | The highest count never has to be lowered when the window shrinks: only a higher one can give a better answer
hint: How many letters must change in "AABA" to make it uniform? | When the window needs k + 1 changes, what do you do?
"""
def character_replacement(s, k):
    count, left, top = {}, 0, 0
    for right, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        top = max(top, count[ch])
        if right - left + 1 - top > k:  #_ right - left + 1 - top
            count[s[left]] -= 1
            left += 1  #_ left += 1 #: Adding {ch} would need more than {k} change{"s" if k != 1 else ""}. Slide the window instead of growing it.
        else:
            pass  #: "{s[left:right + 1]}" needs {right - left + 1 - top} change{"s" if right - left + 1 - top != 1 else ""}, which we can afford. Length {right - left + 1}.
    return len(s) - left  #: The window never shrank, so its size is the answer: {len(s) - left}.

# view: row(s, left=left, right=right, seen=range(left, right + 1)), bag(count, hot=ch), show(k=k, top=top)
# demo: character_replacement("AABABBA", 1)
# test: character_replacement("ABAB", 2) == 4
# test: character_replacement("AABABBA", 1) == 4
# test: character_replacement("AAAA", 0) == 4
# test: character_replacement("ABCDE", 1) == 2

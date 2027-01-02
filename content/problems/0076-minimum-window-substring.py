"""
76. Minimum Window Substring
level: hard
pattern: Sliding Window
tags: string, hash-table
lessons: sliding-window
task: Find the shortest piece of a text that contains every letter of a given word, repeats included. Return an empty string if there is none.
idea: Grow the window until it contains everything, then shrink it from the left for as long as it still does. Every time it is complete and cannot shrink further it is a candidate.
eli5: Pull a net through the water until it holds every kind of fish on your list. Then tighten it from the back until one more pull would lose one.
time: O(n + m)
space: O(size of the alphabet)
brute: Check every piece of the text. | O(n³) | O(m)
spot: The shortest stretch that contains something | Growing can only help the condition and shrinking can only hurt it
trap: Count how many letters are still missing instead of comparing dictionaries every time | A count below zero means the window has more of that letter than needed, which is fine
hint: When does it make sense to move the left edge? | How can one number tell you that the window is complete?
"""
def min_window(s, t):
    need = {}
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    missing, left, best = len(t), 0, ""
    for right, ch in enumerate(s):
        if need.get(ch, 0) > 0:
            missing -= 1  #_ missing -= 1
        need[ch] = need.get(ch, 0) - 1  #: Take in "{ch}". {f"{missing} letter{'s' if missing > 1 else ''} of the word still missing." if missing else "Nothing is missing any more!"}
        while missing == 0:
            if not best or right - left + 1 < len(best):
                best = s[left:right + 1]  #: "{best}" contains everything and is the shortest so far.
            need[s[left]] += 1
            if need[s[left]] > 0:  #_ need[s[left]] > 0
                missing += 1
            left += 1  #_ left += 1 #: Drop "{s[left - 1]}" from the left. {"We needed it, so grow again." if missing else "We can do without it, so keep shrinking."}
    return best

# view: row(s, left=left, right=right, seen=range(left, right + 1)), show(word=t, missing=missing, best=best or None)
# demo: min_window("ADOBECBANC", "ABC")
# test: min_window("ADOBECODEBANC", "ABC") == "BANC"
# test: min_window("a", "a") == "a"
# test: min_window("a", "aa") == ""
# test: min_window("aab", "aab") == "aab"

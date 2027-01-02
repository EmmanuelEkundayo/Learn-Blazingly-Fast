"""
1456. Maximum Number of Vowels in a Substring of Given Length
level: medium
pattern: Sliding Window
tags: string
lessons: sliding-window
name: Fixed window
task: Among all parts of a text with exactly k letters, find the one with the most vowels. Return that number.
idea: When the window moves by one, one letter comes in and one goes out. Only these two change the count.
eli5: You look at a street through a frame that shows three houses. One step to the right, and one house enters the frame while another leaves it.
time: O(n)
space: O(1)
brute: Count the vowels of every part from scratch. | O(n · k) | O(1)
spot: A window of fixed length | The count changes only at the edges
trap: Don't compare before the first window is full | The letter that leaves is k places to the left
hint: How much do two neighbouring windows have in common? | Which two letters decide how the count changes?
"""
def max_vowels(s, k):
    count = best = 0
    for right, c in enumerate(s):
        count += c in "aeiou"  #_ c in "aeiou"
        if right >= k:
            count -= s[right - k] in "aeiou"  #_ s[right - k] in "aeiou"
        best = max(best, count)  #: "{c}" comes in{f', "{s[right - k]}" goes out' if right >= k else ""}. The window holds {count} vowel{"s" * (count != 1)}, the best so far is {best}.
    return best  #_ best

# view: row(s, right=right, seen=range(max(0, right - k + 1), right + 1)), show(k=k, count=count, best=best)
# demo: max_vowels("abciiidef", 3)
# test: max_vowels("abciiidef", 3) == 3
# test: max_vowels("aeiou", 2) == 2
# test: max_vowels("leetcode", 3) == 2
# test: max_vowels("rhythms", 4) == 0

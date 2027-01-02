"""
438. Find All Anagrams in a String
level: medium
pattern: Sliding Window
tags: string, hash-table
lessons: sliding-window, rabin-karp
name: Window of fixed size
task: Return every position in a text where a rearrangement of a given word begins.
idea: Slide a window of the word's length and keep one table: how many of each letter are still needed. If the table is empty, the window is a match.
eli5: Hold a shopping list with a count for each item. Items entering the window are ticked off, items leaving are written back. An empty list means everything is there.
time: O(n)
space: O(1) for 26 letters
brute: Sort every piece and compare it with the sorted word. | O(n · k log k) | O(k)
spot: You need all matches rather than the first | The order inside the window does not matter
trap: The start of the window is right - k + 1 | Remove entries that reach zero so "empty" means "match"
hint: Solve Permutation in String first. What changes if you may not stop at the first match? | What does it mean when no letter is missing and none is left over?
"""
def find_anagrams(s, p):
    k, left_over, found = len(p), {}, []
    def change(ch, by):
        left_over[ch] = left_over.get(ch, 0) + by
        if left_over[ch] == 0:
            del left_over[ch]
    for ch in p:
        change(ch, 1)
    for right, ch in enumerate(s):
        change(ch, -1)  #_ -1
        if right >= k:
            change(s[right - k], 1)  #_ s[right - k], 1
        if not left_over:
            found.append(right - k + 1)  #_ right - k + 1 #: Nothing missing, nothing left over: "{s[right - k + 1:right + 1]}" is a match at {right - k + 1}.
        else:
            pass  #: "{s[max(0, right - k + 1):right + 1]}" does not match yet.
    return found

# view: row(s, hot=right, seen=range(max(0, right - k + 1), right), done=found), bag(left_over, label='needed'), row(found)
# demo: find_anagrams("cbaebabacd", "abc")
# test: find_anagrams("cbaebabacd", "abc") == [0, 6]
# test: find_anagrams("abab", "ab") == [0, 1, 2]
# test: find_anagrams("a", "ab") == []

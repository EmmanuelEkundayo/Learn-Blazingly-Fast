"""
383. Ransom Note
level: easy
pattern: Arrays & Hashing
tags: string, hash-table, counting
lessons: hash-table-internals
name: Count, then spend
task: Can you write a note with letters cut from a magazine? Every letter of the magazine can be used once.
idea: Count the letters you have. Then spend them one by one for the note. If a letter has run out, it can't be done.
eli5: Empty your pockets and count your coins by kind. Then pay, coin by coin, and see whether you run out of one kind.
time: O(n + m)
space: O(1), there are only 26 letters
brute: For every letter of the note, search the magazine and cross one out. | O(n · m) | O(m)
spot: Do I have enough of everything? | The order of the letters does not matter
trap: Count the magazine, not the note | A letter that never occurs counts as 0
hint: What do you need to know about the magazine? Does the order matter? | Lower a counter for every letter you use.
"""
from collections import Counter

def can_construct(note, magazine):
    left = Counter(magazine)  #_ Counter(magazine) #: Count the letters in the magazine.
    for i, c in enumerate(note):
        if left[c] == 0:  #_ left[c] == 0
            return False  #: No "{c}" is left. The note can't be written.
        left[c] -= 1  #_ left[c] -= 1 #: Use one "{c}". {left[c] or "None"} left.
    return True

# view: row(note, i=i, done=range(i or 0)), bag(left, hot=c)
# demo: can_construct("banana", "bandana cab")
# test: can_construct("a", "b") is False
# test: can_construct("aa", "ab") is False
# test: can_construct("aa", "aab") is True
# test: can_construct("", "") is True

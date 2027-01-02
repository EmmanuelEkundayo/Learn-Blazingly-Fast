"""
217. Contains Duplicate
level: easy
pattern: Arrays & Hashing
tags: array, hash-table, sorting
lessons: hash-table-internals, bloom-filter
task: Say whether any value appears at least twice in a list of numbers.
idea: A set answers "have I seen this?" in O(1). Walk the list once and stop at the first yes.
eli5: At the door of a club you stamp every hand. The moment someone arrives who already has a stamp, you know they came twice.
time: O(n)
space: O(n)
brute: Compare every number with every other number. | O(n²) | O(1)
spot: The question is about repeats, not about where they are | You may trade memory for speed
trap: Checking `x in list` is O(n) each time; it must be a set | Comparing len(set(nums)) with len(nums) is correct but never stops early
hint: What do you need to know about the past when you reach a number? | Which structure tells you whether it contains a value without scanning?
"""
def contains_duplicate(nums):
    seen = set()  #: The set of numbers we have met is empty.
    for i, x in enumerate(nums):
        if x in seen:  #_ x in seen #: {x} is already in the set, so it appears twice.
            return True  #: We can stop here without reading the rest.
        seen.add(x)  #: {x} is new. Add it to the set.
    return False

# view: row(nums, i=i), bag(seen, hot=x)
# demo: contains_duplicate([4, 9, 1, 7, 9, 3])
# test: contains_duplicate([1, 2, 3, 1]) is True
# test: contains_duplicate([1, 2, 3, 4]) is False
# test: contains_duplicate([]) is False

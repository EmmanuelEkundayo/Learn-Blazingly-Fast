"""
1207. Unique Number of Occurrences
level: easy
pattern: Arrays & Hashing
tags: array, hash-table, set
lessons: hash-table-internals
name: Count, then compare the counts
task: Count how often each number appears in a list. Are all these counts different from each other?
idea: First count the numbers, then look only at the counts. If one of them has been seen before, the answer is no.
eli5: Count your marbles by colour. Then ask whether any two colours have the same number.
time: O(n)
space: O(n)
brute: Count every number by going through the list again and again. | O(n²) | O(1)
spot: Count first, then ask something about the counts | "All different" calls for a set
trap: The numbers themselves may have any value, only the counts matter | Look at each number once, not at each item
hint: Which two collections do you need, one after the other? | How do you notice that a count appears twice?
"""
def unique_occurrences(nums):
    count = {}
    for i, x in enumerate(nums):
        count[x] = count.get(x, 0) + 1  #_ count.get(x, 0) + 1 #: {x} appears for the {["first", "second", "third", "fourth", "fifth"][count[x] - 1] if count[x] < 6 else str(count[x]) + "th"} time.
    seen = set()
    for x, times in count.items():
        if times in seen:  #_ times in seen
            return False  #: {x} appears {times} times, and so does another number. The counts are not all different.
        seen.add(times)  #_ seen.add(times) #: {x} appears {times} time{"s" * (times != 1)}. No other number did so far.
    return True

# view: row(nums, i=i if seen is None else None), bag(count, hot=x), bag(seen)
# demo: unique_occurrences([1, 2, 2, 5, 5, 2])
# test: unique_occurrences([1, 2, 2, 1, 1, 3]) is True
# test: unique_occurrences([1, 2]) is False
# test: unique_occurrences([-3, 0, 1, -3, 1, 1, 1, -3, 10, 0]) is True

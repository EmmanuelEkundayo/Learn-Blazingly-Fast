"""
435. Non-overlapping Intervals
level: medium
pattern: Intervals
tags: array, greedy, sorting
lessons: kadanes-algorithm
name: Earliest end first
task: What is the smallest number of intervals you must remove so that the rest do not overlap? Touching is allowed.
idea: Look at it the other way round: keep as many as possible. The interval that ends first leaves the most room for the others, so always keep that one.
eli5: To see as many films as possible in a day, always pick the one that finishes earliest among those you can still catch.
time: O(n log n)
space: O(1)
brute: Try every selection of intervals. | O(2ⁿ) | O(n)
spot: Choose as many as possible without conflicts | Sorting by end is the key
trap: Sorting by start can keep one very long interval | An interval may start exactly where the last one ends
hint: If you want to keep as many as possible, which one do you keep first? | How do you go from the number kept to the number removed?
"""
def erase_overlap(intervals):
    intervals.sort(key=lambda p: p[1])  #_ p[1] #: Sort by end: the one that is over first comes first.
    kept, free = 0, float("-inf")
    for i, (start, end) in enumerate(intervals):
        if start >= free:  #_ start >= free
            kept += 1
            free = end  #: {start}–{end} fits. Keep it. From {free} on we are free again.
            ok = i
        else:
            no = i  #: {start}–{end} begins before {free}. Remove it.
    return len(intervals) - kept  #_ len(intervals) - kept

# view: spans(intervals, hot=i, done=trail(ok, name='ok'), bad=trail(no, name='no'), at=free if free is not None and free > float('-inf') else None), show(kept=kept)
# demo: erase_overlap([[1, 2], [2, 3], [3, 6], [1, 3], [5, 7], [6, 8]])
# test: erase_overlap([[1, 2], [2, 3], [3, 4], [1, 3]]) == 1
# test: erase_overlap([[1, 2], [1, 2], [1, 2]]) == 2
# test: erase_overlap([[1, 2], [2, 3]]) == 0
# test: erase_overlap([[1, 100], [11, 22], [1, 11], [2, 12]]) == 2

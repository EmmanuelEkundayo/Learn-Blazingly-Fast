"""
128. Longest Consecutive Sequence
level: medium
pattern: Arrays & Hashing
tags: array, hash-table, union-find
lessons: hash-table-internals, union-find
task: Find the length of the longest run of consecutive whole numbers (like 4, 5, 6, 7) that can be picked from an unsorted list. Aim for linear time.
idea: Put the numbers in a set. A run can only begin at a number whose predecessor is missing, so count upward from those numbers only; every number is then visited at most twice.
eli5: Find the longest train of numbered wagons. Only start counting at a wagon with nothing coupled in front of it, and you never count the same train twice.
time: O(n)
space: O(n)
brute: Sort the numbers and scan for runs. | O(n log n) | O(1)
spot: You need runs of neighbouring values, not neighbouring positions | Sorting would solve it but the task asks for O(n)
trap: Without the check for a predecessor the loop becomes O(n²) on a long run | Loop over the set rather than the list so duplicates are not repeated
hint: How can you tell in O(1) that a number is the start of a run? | Once you know the start, how do you find the end?
"""
def longest_consecutive(nums):
    have = set(nums)  #: Put everything in a set, so "is this number here?" takes one step.
    best = 0
    for x in sorted(have):
        if x - 1 in have:  #_ x - 1
            continue  #: {x - 1} is also here, so {x} is in the middle of a run. Skip it.
        length = 1  #: {x - 1} is missing, so a run starts at {x}.
        while x + length in have:  #_ x + length
            length += 1  #: {x + length - 1} is here as well. The run is now {length} long.
        best = max(best, length)
    return best

# view: row(nums, hot=[i for i, v in enumerate(nums) if v == x], done=[i for i, v in enumerate(nums) if x is not None and length and x <= v < x + length]), bag(have, hot=x, done=range(x, x + length) if length and x is not None else None), show(length=length, best=best)
# demo: longest_consecutive([100, 4, 20, 1, 3, 2])
# test: longest_consecutive([100, 4, 200, 1, 3, 2]) == 4
# test: longest_consecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]) == 9
# test: longest_consecutive([]) == 0
# test: longest_consecutive([1, 2, 0, 1]) == 3

"""
300. Longest Increasing Subsequence
level: medium
pattern: 1-D DP
tags: array, binary-search
lessons: longest-increasing-subsequence, binary-search
name: Smallest possible ends
task: Remove numbers from a list, without changing the order of the rest, until what remains is strictly increasing. How long can it be at most?
idea: For every length, remember the smallest number a rising sequence of that length can end with. A new number either extends the longest one or replaces the first end that is not smaller.
eli5: Deal cards onto piles: a card goes on the leftmost pile whose top is not smaller, otherwise it starts a new pile. The number of piles is the answer.
time: O(n log n)
space: O(n)
brute: For each position, look at all earlier smaller numbers. | O(n²) | O(n)
spot: A longest chain in which order and size both matter | O(n²) is too slow
trap: The list of ends is not the sequence itself, only its length is right | Strictly increasing means an equal number replaces and does not extend
hint: If two rising sequences have the same length, which one is more promising? | How do you quickly find the end that the new number should replace?
"""
from bisect import bisect_left

def length_of_lis(nums):
    ends = []  #: ends[k] is the smallest number a rising sequence of length k + 1 can end with.
    for i, x in enumerate(nums):
        k = bisect_left(ends, x)  #_ bisect_left(ends, x)
        if k == len(ends):  #_ k == len(ends)
            ends.append(x)  #: {x} is larger than every end, so it makes a sequence of length {len(ends)}.
        else:
            old, ends[k] = ends[k], x  #_ x #: {x} is a better (smaller or equal) end for length {k + 1} than {old}. Replace it.
    return len(ends)

# view: row(nums, i=i), row(ends, k=k)
# demo: length_of_lis([10, 9, 2, 5, 3, 7, 101, 18])
# test: length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]) == 4
# test: length_of_lis([0, 1, 0, 3, 2, 3]) == 4
# test: length_of_lis([7, 7, 7]) == 1
# test: length_of_lis([4, 10, 4, 3, 8, 9]) == 3

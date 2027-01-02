"""
219. Contains Duplicate II
level: easy
pattern: Sliding Window
slug: contains-duplicate-ii
tags: array, hash-table
lessons: sliding-window, hash-table-internals
name: Set of the last k numbers
task: Decide whether a list contains two equal numbers that are at most k positions apart.
idea: Only the last k numbers matter, so keep exactly those in a set. If the new number is already in it, its twin is close enough.
eli5: You can only remember the last k faces you saw. If the next face is one of them, somebody came back quickly.
time: O(n)
space: O(k)
brute: Compare every number with the k numbers after it. | O(n · k) | O(1)
spot: Two things must be equal and near each other | The memory can be limited to a window
trap: Check before you add the number, or it matches itself | Remove the number at i - k after checking, not before
hint: Which numbers are still interesting when you are at position i? | Which number has to be forgotten at each step?
"""
def contains_nearby_duplicate(nums, k):
    recent = set()  #: recent will hold the last {k} numbers.
    for i, x in enumerate(nums):
        if x in recent:
            return True  #: {x} is among the last {k} numbers, so its twin is close enough.
        recent.add(x)  #: {x} is not in the last {k}. Remember it.
        if i >= k:
            recent.remove(nums[i - k])  #_ nums[i - k] #: {nums[i - k]} is now too far away. Forget it.
    return False

# view: row(nums, i=i, seen=range(max(0, i - k), i)), bag(recent, hot=x)
# demo: contains_nearby_duplicate([1, 4, 1, 6, 4, 6], 2)
# test: contains_nearby_duplicate([1, 2, 3, 1], 3) is True
# test: contains_nearby_duplicate([1, 0, 1, 1], 1) is True
# test: contains_nearby_duplicate([1, 2, 3, 1, 2, 3], 2) is False

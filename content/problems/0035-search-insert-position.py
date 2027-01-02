"""
35. Search Insert Position
level: easy
pattern: Binary Search
tags: array
lessons: binary-search
name: Lower bound
task: Return the index of a target in a sorted list. If it is missing, return the index where it would have to be inserted.
idea: Both cases are the same question: where is the first number that is not smaller than the target? Keep a range that is sure to contain that border and halve it.
eli5: To put a book back on a sorted shelf you look for the first book that comes after it. Your book goes right in front of that one.
time: O(log n)
space: O(1)
brute: Walk from the left until a number is large enough. | O(n) | O(1)
spot: You look for a border rather than an exact hit | The answers to "is it big enough?" go no, no, yes, yes
trap: The answer can be len(nums), so high starts one past the end | Keep mid in the range when it might be the answer: high = mid
hint: Restate it: you want the first element with some property. Which one? | If the middle has that property, can it still be the answer?
"""
def search_insert(nums, target):
    low, high = 0, len(nums)  #_ len(nums) #: The position is somewhere from 0 to {len(nums)}, the place after the last number.
    while low < high:
        mid = (low + high) // 2
        if nums[mid] < target:  #_ nums[mid] < target
            low = mid + 1  #: {nums[mid]} is smaller than {target}, so the position is further right.
        else:
            high = mid  #_ mid #: {nums[mid]} is not smaller than {target}. The position is index {mid} or further left.
    return low  #: Only index {low} is left.

# view: row(nums, low=low, mid=mid, high=high, dim=[j for j in range(len(nums)) if j < low or j > high]), show(target=target, low=low, high=high)
# demo: search_insert([1, 3, 5, 6, 9, 11], 7)
# test: search_insert([1, 3, 5, 6], 5) == 2
# test: search_insert([1, 3, 5, 6], 2) == 1
# test: search_insert([1, 3, 5, 6], 7) == 4
# test: search_insert([1, 3, 5, 6], 0) == 0

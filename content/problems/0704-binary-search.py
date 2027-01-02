"""
704. Binary Search
level: easy
pattern: Binary Search
tags: array
lessons: binary-search
task: Find the position of a target in a sorted list of different numbers, or return -1. Use logarithmic time.
idea: Look at the middle. Because the list is sorted, one comparison rules out an entire half, and twenty of them are enough for a million numbers.
eli5: Guess a number between 1 and 100: say 50, hear "higher", and never think about 1 to 50 again.
time: O(log n)
space: O(1)
brute: Check every number from the left. | O(n) | O(1)
spot: The data is sorted | One test tells you which half to keep
trap: Use low <= high, or a list of one element is never checked | Move past the middle with mid + 1 and mid - 1, or the loop can run forever
hint: What do you learn when the middle number is smaller than the target? | When is there nothing left to search?
"""
def search(nums, target):
    low, high = 0, len(nums) - 1  #: The target can be anywhere between index 0 and {len(nums) - 1}.
    while low <= high:  #_ low <= high
        mid = (low + high) // 2  #_ (low + high) // 2 #: The middle is index {mid}, where we find {nums[mid]}.
        if nums[mid] == target:
            return mid  #: That is {target}. Found at index {mid}.
        if nums[mid] < target:
            low = mid + 1  #_ mid + 1 #: {nums[mid]} is too small, and so is everything left of it. Drop that half.
        else:
            high = mid - 1  #: {nums[mid]} is too large, and so is everything right of it. Drop that half.
    return -1

# view: row(nums, low=low, mid=mid, high=high, dim=[j for j in range(len(nums)) if j < low or j > high]), show(target=target)
# demo: search([2, 5, 8, 12, 16, 23, 38, 56, 72], 23)
# test: search([-1, 0, 3, 5, 9, 12], 9) == 4
# test: search([-1, 0, 3, 5, 9, 12], 2) == -1
# test: search([5], 5) == 0
# test: search([], 1) == -1

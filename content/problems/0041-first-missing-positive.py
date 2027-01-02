"""
41. First Missing Positive
level: hard
pattern: Arrays & Hashing
tags: array, in-place
lessons: counting-sort, hash-table-internals
name: The list as its own hash table
task: Find the smallest whole number from 1 upward that does not occur in an unsorted list. Use linear time and only constant extra space.
idea: With n numbers the answer lies between 1 and n + 1. So let value v live at index v - 1: swap every number to its own seat, and the first seat with the wrong number is the answer.
eli5: Seats are numbered from 1. Send everyone to the seat on their ticket and ignore tickets that have no seat. The first seat without its owner is the missing number.
time: O(n)
space: O(1)
brute: Put the numbers in a set and try 1, 2, 3 and so on. | O(n) | O(n)
spot: The answer must lie in the range 1 to n + 1 | Constant space is required and you may change the list
trap: Compare with the value in the target seat, not the index, or duplicates swap forever | It looks like O(n²), but every swap seats one number for good
hint: Between which two numbers must the answer lie? | If the list may be rearranged, where would you put the number 3?
"""
def first_missing_positive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:  #_ nums[nums[i] - 1] != nums[i]
            home = nums[i] - 1  #: {nums[i]} belongs at index {home}, but {nums[home]} is sitting there. Swap them.
            nums[i], nums[home] = nums[home], nums[i]  #: Now {nums[home]} is in its own seat.
    i = home = None  #: Everyone who has a seat is in it. Look for the first wrong one.
    for s in range(n):
        if nums[s] != s + 1:  #_ s + 1
            return s + 1  #: Seat {s} should hold {s + 1}, but it holds {nums[s]}. So {s + 1} is missing.
    return n + 1

# view: row(nums, i=i, home=home, done=[j for j, v in enumerate(nums) if v == j + 1], bad=s)
# demo: first_missing_positive([3, 4, -1, 1, 9])
# test: first_missing_positive([1, 2, 0]) == 3
# test: first_missing_positive([3, 4, -1, 1]) == 2
# test: first_missing_positive([7, 8, 9]) == 1
# test: first_missing_positive([1, 1]) == 2

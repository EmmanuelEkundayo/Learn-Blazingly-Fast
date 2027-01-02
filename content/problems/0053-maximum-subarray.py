"""
53. Maximum Subarray
level: medium
pattern: Greedy
tags: array, dynamic-programming, divide-and-conquer
lessons: kadanes-algorithm
name: Kadane
task: Find the unbroken stretch of a list with the largest sum and return that sum. Numbers can be negative.
idea: Carry a running sum. Once it drops below zero it can only pull down whatever follows, so drop it and start again at the next number.
eli5: You walk along a path collecting coins and fines. If your purse goes into debt, throw the purse away and start with an empty one.
time: O(n)
space: O(1)
brute: Add up every stretch. | O(n²) | O(1)
spot: The best stretch ending here follows from the one ending one place earlier | A burden from the past can be dropped
trap: With only negative numbers the answer is the largest of them, not 0 | Compare with the best before the sum is thrown away
hint: When does it pay to keep what you have collected so far? | What is the best sum of a stretch that must end at the current number?
"""
def max_sub_array(nums):
    best = nums[0]
    total = 0
    for i, x in enumerate(nums):
        if total < 0:  #_ total < 0
            total = 0  #: The sum so far is negative. It would only hurt, so drop it and start at {x}.
            start = i
        total += x
        best = max(best, total)  #_ max(best, total) #: Add {x}: the sum is {total}. The best is {best}.
    return best

# view: row(nums, i=i, seen=range(trail('from', start).get('from', 0), (i or 0) + 1)), show(total=total, best=best)
# demo: max_sub_array([-2, 1, -3, 4, -1, 2, 1, -5])
# test: max_sub_array([-2, 1, -3, 4, -1, 2, 1, -5, 4]) == 6
# test: max_sub_array([-3, -1, -2]) == -1
# test: max_sub_array([5, 4, -1, 7, 8]) == 23

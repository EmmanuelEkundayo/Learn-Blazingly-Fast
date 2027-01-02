"""
152. Maximum Product Subarray
level: medium
pattern: 1-D DP
tags: array, dynamic-programming
lessons: kadanes-algorithm
task: Find the unbroken stretch of a list whose numbers have the largest product. Numbers can be negative or zero.
idea: A negative number swaps roles: the smallest product becomes the largest. So carry both the largest and the smallest product that end at the current position.
eli5: Two friends keep score, one with the highest and one with the lowest value. When a minus comes along, they trade places.
time: O(n)
space: O(1)
brute: Multiply out every stretch. | O(n²) | O(1)
spot: The best stretch ending here follows from the one ending before | Negative values can turn the worst into the best
trap: Compute both new values from the old ones, not one after the other | Starting afresh at the current number is always an option, for example after a 0
hint: Why is it not enough to remember the largest product? | Which three candidates exist for the best product that ends here?
"""
def max_product(nums):
    best = high = low = nums[0]  #: At the first number, highest, lowest and best are all {nums[0]}.
    for i in range(1, len(nums)):
        x = nums[i]
        options = (x, high * x, low * x)  #_ low * x #: Three ways to end at {x}: alone, {high} × {x}, or {low} × {x}.
        high, low = max(options), min(options)  #_ max(options), min(options) #: So the highest product ending here is {high}, the lowest {low}.
        best = max(best, high)
    return best

# view: row(nums, i=i), show(high=high, low=low, best=best)
# demo: max_product([2, -3, 4, -2, 0, 5])
# test: max_product([2, 3, -2, 4]) == 6
# test: max_product([-2, 0, -1]) == 0
# test: max_product([-2, 3, -4]) == 24
# test: max_product([-5]) == -5

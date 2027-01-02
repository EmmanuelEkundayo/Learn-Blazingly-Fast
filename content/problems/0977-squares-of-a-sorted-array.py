"""
977. Squares of a Sorted Array
level: easy
pattern: Two Pointers
tags: array, sorting
lessons: two-pointers
task: A sorted list may contain negative numbers. Return the squares of all its numbers, sorted from small to large, in linear time.
idea: The largest square sits at one of the two ends, because the ends are furthest from zero. Take the larger end each time and fill the answer from the back.
eli5: In a valley the highest points are at the two rims. Compare the rims, take the higher one, and walk inward.
time: O(n)
space: O(n) for the answer
brute: Square everything and sort again. | O(n log n) | O(n)
spot: The input is sorted but a function like x² bends the order | The extremes are always at the ends
trap: Fill the answer from the back, since you find the largest first | Compare absolute values or squares, not the numbers themselves
hint: Where is the largest square in [-7, -3, 2, 5]? | After you have taken it, where is the next largest?
"""
def sorted_squares(nums):
    left, right = 0, len(nums) - 1
    out = [0] * len(nums)  #: The largest square is at one of the ends. Fill out from the back.
    for k in range(len(nums) - 1, -1, -1):
        if abs(nums[left]) > abs(nums[right]):  #_ abs(nums[left]) > abs(nums[right])
            out[k] = nums[left] ** 2  #: {nums[left]} is further from zero than {nums[right]}: its square {out[k]} goes to index {k}.
            left += 1
        else:
            out[k] = nums[right] ** 2  #_ nums[right] ** 2 #: {nums[right]} is at least as far from zero as {nums[left]}: its square {out[k]} goes to index {k}.
            right -= 1
    return out

# view: row(nums, left=left, right=right, dim=[j for j in range(len(nums)) if j < left or j > right]), row(out, done=range(k if k is not None else len(out), len(out)))
# demo: sorted_squares([-7, -3, 0, 2, 5])
# test: sorted_squares([-4, -1, 0, 3, 10]) == [0, 1, 9, 16, 100]
# test: sorted_squares([-7, -3, 2, 3, 11]) == [4, 9, 9, 49, 121]
# test: sorted_squares([-2]) == [4]

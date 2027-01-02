"""
153. Find Minimum in Rotated Sorted Array
level: medium
pattern: Binary Search
tags: array
lessons: binary-search
task: A sorted list of different numbers was cut somewhere and the two parts were swapped. Find its smallest number in logarithmic time.
idea: Compare the middle with the last number. If the middle is larger, the drop from large to small lies to its right; if not, the minimum is the middle or lies to its left.
eli5: Walk along a hill road that has one cliff. If you stand higher than the end of the road, the cliff must still be ahead of you.
time: O(log n)
space: O(1)
brute: Look at every number. | O(n) | O(1)
spot: The list is sorted except for one break | One comparison tells you which side the break is on
trap: Compare with the right end; comparing with the left end fails when the list was not rotated | The middle itself can be the minimum, so use high = mid
hint: In [4, 5, 6, 1, 2], what does 6 > 2 tell you? | When the middle is smaller than the right end, where can the minimum be?
"""
def find_min(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] > nums[high]:  #_ nums[mid] > nums[high]
            low = mid + 1  #: {nums[mid]} is larger than {nums[high]} at the end, so the drop is further right.
        else:
            high = mid  #_ mid #: {nums[mid]} is smaller than the end, so from here on it is sorted. The minimum is {nums[mid]} or left of it.
    return nums[low]  #: One number is left: {nums[low]} is the smallest.

# view: bars(nums, low=low, mid=mid, high=high, dim=[j for j in range(len(nums)) if j < low or j > high])
# demo: find_min([6, 8, 9, 11, 1, 2, 4])
# test: find_min([3, 4, 5, 1, 2]) == 1
# test: find_min([4, 5, 6, 7, 0, 1, 2]) == 0
# test: find_min([11, 13, 15, 17]) == 11
# test: find_min([2, 1]) == 1

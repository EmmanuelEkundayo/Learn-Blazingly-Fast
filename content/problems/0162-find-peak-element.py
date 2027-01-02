"""
162. Find Peak Element
level: medium
pattern: Binary Search
tags: array
lessons: binary-search, gradient-descent
task: A peak is a number larger than both its neighbours; beyond the ends the ground counts as minus infinity. Return the index of any peak in logarithmic time. Neighbours are never equal.
idea: Look at the middle and its right neighbour. If the path goes up, it must come down somewhere on that side, so a peak is certain there and the other half can be dropped.
eli5: In fog on a mountain, always walk uphill. You cannot miss every summit, because the map ends in a deep sea on both sides.
time: O(log n)
space: O(1)
brute: Check every number against its neighbours. | O(n) | O(1)
spot: Any valid answer will do | The slope tells you a side that must contain one
trap: This does not find the highest peak, only some peak | Use low < high so that mid + 1 always exists
hint: If nums[mid] < nums[mid + 1], is there surely a peak on the right? Why? | Can the middle itself be the peak when the path goes down?
"""
def find_peak(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] < nums[mid + 1]:  #_ nums[mid] < nums[mid + 1]
            low = mid + 1  #: From {nums[mid]} to {nums[mid + 1]} it goes up, so a peak must come on the right.
        else:
            high = mid  #_ mid #: From {nums[mid]} to {nums[mid + 1]} it goes down, so the peak is {nums[mid]} or further left.
    return low  #: {nums[low]} at index {low} is a peak.

# view: bars(nums, low=low, mid=mid, high=high, dim=[j for j in range(len(nums)) if j < low or j > high])
# demo: find_peak([1, 2, 1, 3, 5, 6, 4, 2, 1])
# test: find_peak([1, 2, 3, 1]) == 2
# test: find_peak([1, 2, 1, 3, 5, 6, 4]) in (1, 5)
# test: find_peak([1]) == 0
# test: find_peak([2, 1]) == 0

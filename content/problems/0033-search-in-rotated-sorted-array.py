"""
33. Search in Rotated Sorted Array
level: medium
pattern: Binary Search
tags: array
lessons: binary-search
task: A sorted list of different numbers was cut once and the parts were swapped. Find the index of a target in logarithmic time, or return -1.
idea: Wherever you cut, at least one half is still in order. Find out which, check whether the target lies between its two ends, and you know which half to keep.
eli5: A deck of sorted cards was cut once. Split it in the middle: one of the two piles is still in perfect order, and there you can see right away whether your card belongs.
time: O(log n)
space: O(1)
brute: Look at every number. | O(n) | O(1)
spot: Sorted data with one break and a search in O(log n) | You can name a half that is certainly sorted
trap: Use <= when checking the left half, because low and mid can be the same | Include the outer end of the sorted half in the comparison
hint: How can you see that the left half is sorted? | If a half is sorted, how do you test whether the target is in it?
"""
def search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid  #: The middle is {target}. Found at index {mid}.
        if nums[low] <= nums[mid]:  #_ nums[low] <= nums[mid]
            if nums[low] <= target < nums[mid]:  #_ nums[low] <= target < nums[mid]
                high = mid - 1  #: The left half {nums[low]} to {nums[mid]} is sorted and {target} fits into it. Go left.
            else:
                low = mid + 1  #: The left half ending in {nums[mid]} is sorted, but {target} is not in its range. Go right.
        else:
            if nums[mid] < target <= nums[high]:
                low = mid + 1  #: The right half {nums[mid]} to {nums[high]} is sorted and {target} fits into it. Go right.
            else:
                high = mid - 1  #: The right half {nums[mid]} to {nums[high]} is sorted, but {target} is not in its range. Go left.
    return -1

# view: bars(nums, low=low, mid=mid, high=high, dim=[j for j in range(len(nums)) if j < low or j > high]), show(target=target)
# demo: search([5, 6, 8, 9, 11, 1, 2, 4], 4)
# test: search([4, 5, 6, 7, 0, 1, 2], 0) == 4
# test: search([4, 5, 6, 7, 0, 1, 2], 3) == -1
# test: search([1], 0) == -1
# test: search([3, 1], 1) == 1

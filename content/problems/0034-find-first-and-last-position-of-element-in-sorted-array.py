"""
34. Find First and Last Position of Element in Sorted Array
level: medium
pattern: Binary Search
tags: array
lessons: binary-search
name: Two lower bounds
task: A sorted list may contain a target several times. Return the first and the last index where it stands, or [-1, -1], in logarithmic time.
idea: Write one search that finds the first number not smaller than x. The first position is that search for the target; the last is the same search for target + 1, minus one.
eli5: To find all the pages for the letter M, look up where M starts and where N starts. Everything in between is M.
time: O(log n)
space: O(1)
brute: Find one occurrence and walk left and right from it. | O(n) | O(1)
spot: You need the whole range of equal values | A border search can be used twice
trap: Walking outward from one hit is linear when all values are equal | Check that the first position really holds the target
hint: How would you find only the first occurrence? | How can the same function give you the end of the range?
"""
def search_range(nums, target):
    def first_at_least(x):
        low, high = 0, len(nums)
        while low < high:
            mid = (low + high) // 2
            if nums[mid] < x:  #_ nums[mid] < x
                low = mid + 1  #: Looking for the first number ≥ {x}: {nums[mid]} is too small, go right.
            else:
                high = mid  #: Looking for the first number ≥ {x}: {nums[mid]} qualifies, but an earlier one might too.
        return low

    start = first_at_least(target)  #: The first number that is at least {target} is at index {start}.
    if start == len(nums) or nums[start] != target:
        return [-1, -1]
    end = first_at_least(target + 1) - 1  #_ target + 1 #: The first number above {target} is at index {end + 1}, so the last {target} is at {end}.
    return [start, end]

# view: row(nums, low=low, mid=mid, high=high, done=range(start, (end if end is not None else start) + 1) if start is not None else None), show(target=target)
# demo: search_range([2, 4, 4, 7, 7, 7, 9], 7)
# test: search_range([5, 7, 7, 8, 8, 10], 8) == [3, 4]
# test: search_range([5, 7, 7, 8, 8, 10], 6) == [-1, -1]
# test: search_range([], 0) == [-1, -1]
# test: search_range([2, 2], 2) == [0, 1]

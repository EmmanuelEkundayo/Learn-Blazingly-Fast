"""
560. Subarray Sum Equals K
level: medium
pattern: Arrays & Hashing
tags: array, hash-table, prefix-sum
lessons: prefix-sum, hash-table-internals
name: Prefix sums in a dictionary
task: Count the stretches of neighbouring numbers in a list that add up to k. Numbers may be negative.
idea: A stretch sums to k exactly when two running totals differ by k. While adding up, ask how many earlier totals equal total - k; each of them starts a valid stretch here.
eli5: Your step counter shows 1,200 now. To find walks of exactly 500 steps, look for earlier moments when it showed 700.
time: O(n)
space: O(n)
brute: Try every start and keep adding to the right. | O(n²) | O(1)
spot: You count or find subarrays with an exact sum | Negative numbers rule out a sliding window
trap: Start with the total 0 counted once, or stretches that begin at index 0 are missed | Look up total - k before you store the current total
hint: How do you get the sum of a stretch from two running totals? | If the total is 12 now and k is 5, which earlier total are you looking for?
"""
def subarray_sum(nums, k):
    seen = {0: 1}  #_ 0: 1 #: Before any number the running total is 0. We have seen that total once.
    total = found = 0
    for i, x in enumerate(nums):
        total += x  #: Add {x}. The running total is {total}, so look for an earlier total of {total - k}.
        if total - k in seen:
            found += seen[total - k]  #_ total - k #: {total - k} was seen {seen[total - k]} time{"s" if seen[total - k] > 1 else ""}. Each is the start of a stretch that ends here: {found} found.
        seen[total] = seen.get(total, 0) + 1
    return found

# view: row(nums, i=i), bag(seen, hot=total - k), show(k=k, total=total, found=found)
# demo: subarray_sum([3, 4, -7, 7, 2], 7)
# test: subarray_sum([1, 1, 1], 2) == 2
# test: subarray_sum([1, 2, 3], 3) == 2
# test: subarray_sum([1, -1, 0], 0) == 3
# test: subarray_sum([3, 4, 7, 2, -3, 1, 4, 2], 7) == 4

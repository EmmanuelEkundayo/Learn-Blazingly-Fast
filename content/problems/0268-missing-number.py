"""
268. Missing Number
level: easy
pattern: Bit Manipulation
tags: array, math, bit-manipulation
lessons: xor-linked-list, prefix-sum
name: XOR of positions and values
task: A list holds n different numbers from 0 to n, so exactly one is missing. Find it.
idea: XOR all positions 0 to n with all numbers of the list. Everything that exists appears twice and cancels out; only the missing number is left.
eli5: Pair up name tags with guests. Each tag that finds its guest is put away, and the tag left over belongs to the one who did not come.
time: O(n)
space: O(1)
brute: For each number from 0 to n, search the list. | O(n²) | O(1)
spot: One element is missing from a complete range | Pairs cancel out
trap: The value n has no position, so start with it | The sum formula n(n + 1) / 2 works too, but it can overflow in other languages
hint: Which numbers would you have without the gap? | How can equal numbers cancel each other out?
"""
def missing_number(nums):
    left = len(nums)  #_ len(nums) #: The positions go from 0 to {len(nums) - 1}. The number {len(nums)} has no position, so start with it.
    for i, x in enumerate(nums):
        left ^= i ^ x  #_ i ^ x #: XOR with the position {i} and the number {x}: {left}.
    return left  #: Every number that exists cancelled out. {left} is missing.

# view: row(nums, i=i), bits(left, n=4), show(left=left)
# demo: missing_number([3, 0, 1, 5, 4])
# test: missing_number([3, 0, 1]) == 2
# test: missing_number([0, 1]) == 2
# test: missing_number([9, 6, 4, 2, 3, 5, 7, 0, 1]) == 8
# test: missing_number([0]) == 1

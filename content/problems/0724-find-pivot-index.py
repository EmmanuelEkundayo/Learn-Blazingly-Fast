"""
724. Find Pivot Index
level: easy
pattern: Arrays & Hashing
tags: array, prefix-sum
lessons: prefix-sum
name: Left sum and total
task: Find the first position where the sum of all numbers to its left equals the sum of all numbers to its right. If there is none, return -1.
idea: If you know the total and the sum on the left, you get the sum on the right for free: total minus left minus the number itself.
eli5: A plank with weights: look for the spot where it balances. What is not on the left, and not right above the spot, must be on the right.
time: O(n)
space: O(1)
brute: Add up both sides for every position. | O(n²) | O(1)
spot: Compare what is before and after a position | One side follows from the total
trap: The number at the position itself belongs to neither side | Compare before you add the number to the left sum
hint: What do left, right and the number in the middle add up to? | You need to calculate only one of the two sides.
"""
def pivot_index(nums):
    total, left = sum(nums), 0  #_ sum(nums) #: All numbers together are {total}. Nothing is to the left yet.
    for i, x in enumerate(nums):
        right = total - left - x  #_ total - left - x #: Left of {x} there is {left}, right of it {total} - {left} - {x} = {right}. {"Balanced!" if left == right else "Not equal."}
        if left == right:
            return i
        left += x  #_ left += x
    return -1

# view: row(nums, i=i, seen=range(i or 0), done=i if left == right else None), show(total=total, left=left, right=right)
# demo: pivot_index([1, 7, 3, 6, 5, 6])
# test: pivot_index([1, 7, 3, 6, 5, 6]) == 3
# test: pivot_index([1, 2, 3]) == -1
# test: pivot_index([2, 1, -1]) == 0
# test: pivot_index([-1, -1, 0, 1, 1, 0]) == 5

"""
167. Two Sum II - Input Array Is Sorted
level: medium
pattern: Two Pointers
slug: two-sum-ii-input-array-is-sorted
tags: array, binary-search
lessons: two-pointers, binary-search
task: A list is sorted from small to large. Find the two numbers that add up to a target and return their positions, counted from 1, using constant extra space.
idea: Start with the smallest and the largest number. If the sum is too small, only a larger left number can help; if it is too large, only a smaller right number can. Every step rules out one number for good.
eli5: You need two weights that balance a scale. Hold the lightest and the heaviest: too light means swap the light one for the next heavier, too heavy means swap the heavy one.
time: O(n)
space: O(1)
brute: Try every pair of numbers. | O(n²) | O(1)
spot: The list is sorted and you need a pair | Moving one end can only push the result in one direction
trap: The answer counts from 1 | If the list were unsorted, sorting it would lose the original positions
hint: If the smallest and the largest number together are too small, what does that say about the smallest? | Which pointer do you move when the sum is too large?
"""
def two_sum(numbers, target):
    left, right = 0, len(numbers) - 1  #: Start with the smallest, {numbers[left]}, and the largest, {numbers[right]}.
    while left < right:
        total = numbers[left] + numbers[right]
        if total == target:
            return [left + 1, right + 1]  #: {numbers[left]} + {numbers[right]} = {total}. Found, at positions {left + 1} and {right + 1}.
        if total < target:
            left += 1  #_ left += 1 #: {total} is too small. Even the largest partner could not save {numbers[left - 1]}, so drop it.
        else:
            right -= 1  #_ right -= 1 #: {total} is too large. Even the smallest partner was too much for {numbers[right + 1]}, so drop it.

# view: row(numbers, left=left, right=right, dim=[j for j in range(len(numbers)) if j < left or j > right]), show(target=target, total=total)
# demo: two_sum([1, 3, 4, 6, 8, 11], 10)
# test: two_sum([2, 7, 11, 15], 9) == [1, 2]
# test: two_sum([2, 3, 4], 6) == [1, 3]
# test: two_sum([-1, 0], -1) == [1, 2]

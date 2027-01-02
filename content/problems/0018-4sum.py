"""
18. 4Sum
level: medium
pattern: Two Pointers
slug: 4sum
tags: array, sorting
lessons: two-pointers
task: Find all different sets of four numbers in a list that add up to a target.
idea: Fix two numbers with two loops and solve the remaining pair with two pointers. Sorting makes repeats sit side by side, so each of them can be skipped.
eli5: It is 3Sum with one more friend at the table: two people stay seated while the other two walk toward each other.
time: O(n³)
space: O(1) besides sorting and the answer
brute: Try every set of four numbers. | O(n⁴) | O(n)
spot: A k-sum with k greater than three: fix all but two | The answer must not contain the same set twice
trap: Skip a repeated number only after its first use in the same loop, so compare with the previous index and check j > i + 1 | The target can be negative, so "stop when the number is positive" no longer works
hint: How did 3Sum reduce to a pair? Do the same once more. | In the second loop, when is a repeated value allowed?
"""
def four_sum(nums, target):
    nums.sort()  #: Sorted: {nums}.
    found, n = [], len(nums)
    for i in range(n - 3):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        for j in range(i + 1, n - 2):
            if j > i + 1 and nums[j] == nums[j - 1]:  #_ i + 1
                continue
            left, right = j + 1, n - 1
            need = target - nums[i] - nums[j]  #_ target - nums[i] - nums[j] #: Fix {nums[i]} and {nums[j]}. The other two must add up to {need}.
            while left < right:
                pair = nums[left] + nums[right]
                if pair == need:
                    found.append([nums[i], nums[j], nums[left], nums[right]])  #: {nums[left]} + {nums[right]} = {need}. Set number {len(found)}.
                    left += 1
                    while left < right and nums[left] == nums[left - 1]:
                        left += 1
                elif pair < need:
                    left += 1  #: {pair} is less than {need}: left moves up.
                else:
                    right -= 1  #: {pair} is more than {need}: right moves down.
    return found

# view: row(nums, i=i, j=j, left=left, right=right), row(found, label='found'), show(need=need, pair=pair)
# demo: four_sum([1, 0, -1, 0, -2, 2], 0)
# test: four_sum([1, 0, -1, 0, -2, 2], 0) == [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]
# test: four_sum([2, 2, 2, 2, 2], 8) == [[2, 2, 2, 2]]
# test: four_sum([1, 2, 3], 6) == []

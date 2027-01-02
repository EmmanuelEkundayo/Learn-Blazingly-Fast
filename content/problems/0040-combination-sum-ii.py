"""
40. Combination Sum II
level: medium
pattern: Backtracking
slug: combination-sum-ii
tags: array, recursion
lessons: subset-sum
task: Find all different combinations of numbers from a list that add up to a target. Each entry of the list may be used once, but the list can contain equal numbers.
idea: Combination Sum with two changes: move on to i + 1 after choosing a number, and in each place skip a number that equals the one tried just before.
eli5: Now you pay with the coins that are really in your purse. Two equal coins are interchangeable, so try only one of them for each place.
time: O(n · 2ⁿ)
space: O(n)
brute: Test all subsets and remove repeats. | O(n · 2ⁿ) | O(n · 2ⁿ)
spot: Each item at most once, and repeats in the input | No repeated answers allowed
trap: The check i > start allows equal numbers in different places, such as 1 + 1 + 6 | Without sorting neither the skip nor the early stop works
hint: What changes in Combination Sum when a number can be used only once? | When would two equal numbers produce the same combination?
"""
def combination_sum2(nums, target):
    nums.sort()
    out, chosen = [], []
    def add(start, left):
        if left == 0:
            out.append(chosen[:])  #: {chosen} adds up to {target}. Save it.
            return
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:  #_ nums[i] == nums[i - 1]
                continue  #: A second {nums[i]} in the same place gives the same combinations. Skip it.
            if nums[i] > left:
                break  #: {nums[i]} is more than the {left} that is left. Go back.
            chosen.append(nums[i])  #: Take {nums[i]}. {left - nums[i]} is left to fill.
            add(i + 1, left - nums[i])  #_ i + 1
            chosen.pop()
    add(0, target)
    return out

# view: row(nums, i=i, start=start), row(chosen), show(left=target - sum(chosen)), row(out)
# demo: combination_sum2([1, 2, 5, 1, 6], 8)
# test: sorted(combination_sum2([10, 1, 2, 7, 6, 1, 5], 8)) == [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]
# test: sorted(combination_sum2([2, 5, 2, 1, 2], 5)) == [[1, 2, 2], [5]]
# test: combination_sum2([3], 2) == []

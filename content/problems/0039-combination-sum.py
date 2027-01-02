"""
39. Combination Sum
level: medium
pattern: Backtracking
tags: array, recursion
lessons: subset-sum, coin-change, knapsack-unbounded
task: Find all combinations of numbers from a list of different positive numbers that add up to a target. A number may be used as often as you like.
idea: Build combinations in the order of the list. After choosing a number you may choose it again or a later one, but never an earlier one, so each combination comes up once.
eli5: Pay 7 euros with coins. If you always take the small coins before the larger ones, you never count the same handful twice.
time: O(2ᵗ) in the worst case, far less with early stops
space: O(t) for the depth of the search
brute: Try all lists of numbers up to the target and remove repeats. | far more | O(answer)
spot: All ways to reach a sum | Order does not matter, and reuse is allowed
trap: Continue with the same index i, not i + 1, as numbers can repeat | Sort first, so you can stop when a number exceeds what is left
hint: How do you avoid finding 2 + 2 + 3 and 3 + 2 + 2? | When can you stop trying larger numbers?
"""
def combination_sum(nums, target):
    nums.sort()
    out, chosen = [], []
    def add(start, left):
        if left == 0:
            out.append(chosen[:])  #: Nothing is left to fill: {chosen} is a combination.
            return
        for i in range(start, len(nums)):
            if nums[i] > left:  #_ nums[i] > left
                break  #: {nums[i]} is more than the {left} that is left, and later numbers are larger still. Go back.
            chosen.append(nums[i])  #: Take {nums[i]}. {left - nums[i]} is left to fill.
            add(i, left - nums[i])  #_ i, left - nums[i]
            chosen.pop()  #_ chosen.pop()
    add(0, target)
    return out

# view: row(nums, i=i, start=start), row(chosen), show(left=target - sum(chosen)), row(out)
# demo: combination_sum([2, 3, 5], 7)
# test: sorted(combination_sum([2, 3, 6, 7], 7)) == [[2, 2, 3], [7]]
# test: sorted(combination_sum([2, 3, 5], 8)) == [[2, 2, 2, 2], [2, 3, 3], [3, 5]]
# test: combination_sum([2], 1) == []

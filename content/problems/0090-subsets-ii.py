"""
90. Subsets II
level: medium
pattern: Backtracking
slug: subsets-ii
tags: array, recursion
lessons: subset-sum, dfs-graph
task: Return all different selections from a list that may contain equal numbers.
idea: Sort first. In each position, choosing the second of two equal numbers leads to the same selections as choosing the first, so skip it.
eli5: You have two identical red balls. "Take the left one" and "take the right one" look the same in the bag, so only count one of them.
time: O(n · 2ⁿ)
space: O(n) besides the answer
brute: Build all subsets and remove repeats with a set. | O(n · 2ⁿ) | O(n · 2ⁿ)
spot: All combinations, but equal items may not give equal answers twice | Sorting puts equal items side by side
trap: Skip only when i > start; the first use in a round is allowed | Without sorting, equal numbers are not neighbours
hint: When do two different choices lead to the same selection? | How do you recognise a repeated number in a sorted list?
"""
def subsets_with_dup(nums):
    nums.sort()
    out, chosen = [], []
    def grow(start):
        out.append(chosen[:])  #: Every selection on the way counts. Save {chosen}.
        for i in range(start, len(nums)):  #_ start
            if i > start and nums[i] == nums[i - 1]:  #_ i > start
                skip = i
                continue  #: Another {nums[i]} in the same place would repeat what we have. Skip it.
            chosen.append(nums[i])
            grow(i + 1)  #_ i + 1
            chosen.pop()
    grow(0)
    return out

# view: row(nums, i=i, start=start), row(chosen), row(out)
# demo: subsets_with_dup([1, 2, 2])
# test: sorted(subsets_with_dup([1, 2, 2])) == [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]
# test: sorted(subsets_with_dup([0])) == [[], [0]]
# test: len(subsets_with_dup([4, 4, 4, 1, 4])) == 10

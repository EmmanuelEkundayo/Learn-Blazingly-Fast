"""
78. Subsets
level: medium
pattern: Backtracking
tags: array, recursion
lessons: subset-sum, dfs-graph
task: Return all possible selections from a list of different numbers, including none and all of them.
idea: For each number there are two choices: take it or leave it. Walk through these choices depth first, and undo a choice before trying the other one.
eli5: Packing for a trip: for every item say yes or no. Each complete list of yes and no answers is one possible suitcase.
time: O(n · 2ⁿ)
space: O(n) besides the answer
brute: Count from 0 to 2ⁿ - 1 and read the bits as yes and no. | O(n · 2ⁿ) | O(1)
spot: "All subsets", "all selections" | Every item is either in or out
trap: Save a copy of the current selection, not the list itself | Undo the last choice before you go on
hint: How many selections are there for three numbers? | After exploring "take 1", what must you do before exploring "leave 1"?
"""
def subsets(nums):
    out, chosen = [], []
    def decide(i):
        if i == len(nums):
            out.append(chosen[:])  #_ chosen[:] #: Every number is decided. Save {chosen}.
            return
        chosen.append(nums[i])  #: Take {nums[i]}.
        decide(i + 1)
        chosen.pop()  #_ chosen.pop() #: Back again: this time leave {nums[i]} out.
        decide(i + 1)  #_ i + 1
    decide(0)
    return out

# view: row(nums, i=i, done=[j for j, v in enumerate(nums) if v in chosen]), row(chosen), row(out)
# demo: subsets([1, 2, 3])
# test: sorted(subsets([1, 2, 3])) == [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
# test: sorted(subsets([0])) == [[], [0]]
# test: len(subsets([1, 2, 3, 4, 5])) == 32

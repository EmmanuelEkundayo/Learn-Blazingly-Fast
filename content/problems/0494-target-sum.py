"""
494. Target Sum
level: medium
pattern: 2-D DP
tags: dynamic-programming, backtracking
lessons: subset-sum, dynamic-programming-knapsack
task: Put a plus or a minus in front of every number of a list. In how many ways does the result equal a target?
idea: Different choices often lead to the same sum. Instead of following each choice separately, count how many choices lead to each sum, number by number.
eli5: At every fork people go left or right. You do not follow each person; you only count how many stand at every spot after each fork.
time: O(n · range of sums)
space: O(range of sums)
brute: Try both signs for every number. | O(2ⁿ) | O(n)
spot: Two choices per item, and only the final total counts | Many ways meet in the same intermediate total
trap: A 0 counts twice, as +0 and -0 | Build a new dictionary for each number
hint: After three numbers there are 8 choices, but how many different sums? | What do you need to know about each sum?
"""
def find_target_sum_ways(nums, target):
    ways = {0: 1}  #: Before the first number the sum is 0, in one way.
    for i, x in enumerate(nums):
        new = {}
        for s, n in ways.items():
            new[s + x] = new.get(s + x, 0) + n  #_ new.get(s + x, 0) + n
            new[s - x] = new.get(s - x, 0) + n  #_ s - x
        ways = new  #_ new #: After plus or minus {x} the sums are {", ".join(f"{s} ({n}×)" for s, n in sorted(ways.items()))}.
    return ways.get(target, 0)  #: The target {target} was reached in {ways.get(target, 0)} ways.

# view: row(nums, i=i), bag(dict(sorted(ways.items())), label='ways', hot=target)
# demo: find_target_sum_ways([1, 1, 2, 1], 3)
# test: find_target_sum_ways([1, 1, 1, 1, 1], 3) == 5
# test: find_target_sum_ways([1], 1) == 1
# test: find_target_sum_ways([0, 0, 1], 1) == 4
# test: find_target_sum_ways([2], 1) == 0

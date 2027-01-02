"""
416. Partition Equal Subset Sum
level: medium
pattern: 1-D DP
tags: array, dynamic-programming
lessons: subset-sum, dynamic-programming-knapsack
task: Can a list of positive numbers be split into two groups with the same sum?
idea: Both groups must have half of the total. So the question is whether some selection adds up to that half; keep the set of all sums you can reach.
eli5: Two kids want to share a pile of coins fairly. If one of them can pick coins worth exactly half, the rest is worth half too.
time: O(n · sum)
space: O(sum)
brute: Try every selection. | O(2ⁿ) | O(n)
spot: Split into equal parts, or reach an exact total with each item used once | The sums are small enough to list
trap: An odd total can never be split | Build the new sums from the old set, so that no number is used twice
hint: How large must the sum of each group be? | If you can reach the sums {0, 3}, what can you reach after adding the number 5?
"""
def can_partition(nums):
    total = sum(nums)
    if total % 2:  #_ total % 2
        return False
    half = total // 2
    sums = {0}  #: The total is {total}, so each group needs {half}. With no numbers we reach only 0.
    for i, x in enumerate(nums):
        sums |= {s + x for s in sums if s + x <= half}  #_ s + x for s in sums #: With {x} we can reach: {sorted(sums)}.
        if half in sums:  #_ half in sums
            return True  #: {half} is among them. The rest of the numbers adds up to {half} as well.
    return False

# view: row(nums, i=i), row(range(half + 1), label='sum', done=sums), show(half=half)
# demo: can_partition([3, 1, 5, 2, 9])
# test: can_partition([1, 5, 11, 5]) is True
# test: can_partition([1, 2, 3, 5]) is False
# test: can_partition([2, 2, 3, 5]) is False
# test: can_partition([1, 1]) is True

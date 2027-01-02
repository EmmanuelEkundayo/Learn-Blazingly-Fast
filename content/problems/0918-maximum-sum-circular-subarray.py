"""
918. Maximum Sum Circular Subarray
level: medium
pattern: Greedy
tags: array, dynamic-programming
lessons: kadanes-algorithm
name: Largest and smallest run
task: A list is joined to a circle: after the last number comes the first. Find the largest sum of a connected, non-empty part.
idea: A part that goes over the edge leaves out a connected part in the middle. So it is best when the part left out is as small as possible: the total minus the smallest run.
eli5: To get the biggest slice of a round cake, you can also look for the worst slice and take everything else.
time: O(n)
space: O(1)
brute: Try every start and every length around the circle. | O(n²) | O(1)
spot: A list that wraps around | Kadane's algorithm, once for the maximum and once for the minimum
trap: If all numbers are negative, the smallest run is everything, and nothing would be left | The part must contain at least one number
hint: What is left over in the middle when the best part goes over the edge? | How do you find the smallest run?
"""
def max_circular_sum(nums):
    total = high = low = 0
    best, worst = float("-inf"), float("inf")
    for i, x in enumerate(nums):
        high = max(high, 0) + x  #_ max(high, 0) + x
        low = min(low, 0) + x  #_ min(low, 0) + x
        best, worst, total = max(best, high), min(worst, low), total + x  #: Runs that end at {x}: the largest has the sum {high}, the smallest {low}.
    if best < 0:
        return best
    return max(best, total - worst)  #_ total - worst #: Without going over the edge: {best}. Over the edge: {total} - ({worst}) = {total - worst}.

# view: row(nums, i=i), show(high=high, best=best, low=low, worst=worst, total=total)
# demo: max_circular_sum([5, -3, -2, 4, 1])
# test: max_circular_sum([1, -2, 3, -2]) == 3
# test: max_circular_sum([5, -3, 5]) == 10
# test: max_circular_sum([-3, -2, -3]) == -2

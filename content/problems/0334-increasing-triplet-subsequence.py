"""
334. Increasing Triplet Subsequence
level: medium
pattern: Greedy
tags: array
lessons: longest-increasing-subsequence
name: Smallest first and second
task: Is there a trio in the list where an earlier number is smaller than a later one, and that one is smaller than an even later one? They need not stand next to each other.
idea: Remember the smallest number so far, and the smallest one that has something smaller before it. Anything larger than both completes a trio.
eli5: You need three steps of a staircase. Keep the lowest first step and the lowest second step you have found. Any higher one is step three.
time: O(n)
space: O(1)
brute: Try every three positions. | O(n³) | O(1)
spot: A rising sequence of fixed length | Keeping the smallest candidates leaves most room
trap: first may be replaced after second was found. second still proves that something smaller came before it | Equal numbers don't count as rising
hint: What makes a good first number: small or large? | If you already have a pair, what would complete it?
"""
def increasing_triplet(nums):
    first = second = float("inf")
    for i, x in enumerate(nums):
        if x <= first:  #_ x <= first
            first = x  #: {x} is the smallest number so far. It is the best first step.
        elif x <= second:  #_ x <= second
            second = x  #_ second = x #: {x} is larger than {first}. It is the best second step.
        else:
            return True  #: {x} is larger than {second}, and something smaller than {second} came before it. That is a trio.
    return False

# view: bars(nums, i=i), show(first=first, second=second)
# demo: increasing_triplet([5, 8, 4, 2, 7, 1, 9])
# test: increasing_triplet([1, 2, 3, 4, 5]) is True
# test: increasing_triplet([5, 4, 3, 2, 1]) is False
# test: increasing_triplet([2, 1, 5, 0, 4, 6]) is True
# test: increasing_triplet([1, 1, 1, 1]) is False

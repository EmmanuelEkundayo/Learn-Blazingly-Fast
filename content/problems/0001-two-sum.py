"""
1. Two Sum
level: easy
pattern: Arrays & Hashing
tags: array, hash-table
lessons: hash-table-internals, two-pointers
task: You get a list of numbers and a target. Return the positions of the two different numbers that add up to the target. There is always exactly one such pair.
idea: For each number x, the partner you need is already decided: target - x. Remember every number you have passed in a dictionary, and the question becomes one instant lookup.
eli5: You are at a party holding puzzle piece 7 and you need pieces that make 9. Instead of comparing with every guest, you check the guest list for a 2.
time: O(n)
space: O(n)
brute: Try every pair of numbers. | O(n²) | O(1)
spot: You need a pair that satisfies a + b = target and the list is not sorted | "Have I seen X before?" comes up inside a loop
trap: Look for the partner before you store the current number, or a number can pair with itself | The answer is positions, not values, so sorting first loses them
hint: For a given x, how many values could its partner have? | What could you store while walking the list so that checking for the partner takes O(1)?
"""
def two_sum(nums, target):
    seen = {}  #: seen will map each number we pass to its position.
    for i, x in enumerate(nums):
        need = target - x  #_ target - x #: We hold {x} at position {i}. Its partner must be {target} - {x} = {need}.
        if need in seen:
            return [seen[need], i]  #: {need} is in seen, at position {seen[need]}. The pair is found.
        seen[x] = i  #_ i #: {need} has not come by yet. Remember that {x} is at position {i}.

# view: row(nums, i=i, done=seen.get(need)), bag(seen, hot=need), show(target=target, need=need)
# demo: two_sum([11, 4, 2, 15, 7], 9)
# test: two_sum([2, 7, 11, 15], 9) == [0, 1]
# test: two_sum([3, 2, 4], 6) == [1, 2]
# test: two_sum([3, 3], 6) == [0, 1]
# test: two_sum([-1, -2, -3, -4, -5], -8) == [2, 4]

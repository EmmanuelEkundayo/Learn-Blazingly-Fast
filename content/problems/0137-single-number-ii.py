"""
137. Single Number II
level: medium
pattern: Bit Manipulation
tags: array
lessons: bitmask-dp, boyer-moore-voting
name: Count bits up to three
task: Every number in a list appears three times, except one that appears once. Find it in one pass with constant extra memory.
idea: Count every bit column on its own, but only up to three, then start again at zero. Numbers that come three times cancel out, and the bits of the single one remain.
eli5: Each light has a switch with three positions: off, one, two. Three presses bring it back to off. The lights that are still on belong to the single number.
time: O(n)
space: O(1)
brute: Count every number in a dictionary. | O(n) | O(n)
spot: All but one appear the same number of times | Constant memory is asked
trap: XOR alone only cancels pairs | Update ones first, and use the new value for twos
hint: If you add up one bit column over all numbers, what does the rest after dividing by 3 tell you? | Two variables are enough to hold a count of 0, 1 or 2 for every bit.
"""
def single_number(nums):
    ones = twos = 0
    for i, x in enumerate(nums):
        ones = (ones ^ x) & ~twos  #_ (ones ^ x) & ~twos
        twos = (twos ^ x) & ~ones  #_ (twos ^ x) & ~ones #: Add {x}, which is {x:04b}. Bits seen once so far: {ones:04b}. Seen twice: {twos:04b}.
    return ones  #_ ones #: Everything that came three times is back at zero. What was seen once is {ones}.

# view: row(nums, i=i), bits(x, n=4), bits(ones, n=4, done=[b for b in range(4) if (ones or 0) >> b & 1]), bits(twos, n=4, seen=[b for b in range(4) if (twos or 0) >> b & 1])
# demo: single_number([6, 6, 9, 6, 5, 5, 5])
# test: single_number([2, 2, 3, 2]) == 3
# test: single_number([0, 1, 0, 1, 0, 1, 99]) == 99
# test: single_number([-2, -2, 1, -2]) == 1
# test: single_number([-4, 7, 7, 7]) == -4

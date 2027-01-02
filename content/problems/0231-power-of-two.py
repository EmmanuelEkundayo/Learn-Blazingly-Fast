"""
231. Power of Two
level: easy
pattern: Bit Manipulation
tags: bit-manipulation, math
lessons: bitmask-dp
name: Exactly one bit
task: Decide whether a whole number is a power of two: 1, 2, 4, 8 and so on.
idea: A power of two has exactly one 1 in binary. Remove that one with n & (n - 1), and nothing may be left.
eli5: A row of lamps shows a power of two if exactly one lamp is on. Switch off one lamp: if it is dark, the answer is yes.
time: O(1)
space: O(1)
brute: Divide by two for as long as it works. | O(log n) | O(1)
spot: Exactly one bit is set | A trick with n - 1
trap: 0 and negative numbers are not powers of two | Without the check n > 0, zero would pass
hint: Write 8 and 16 in binary. What do they have in common? | What is 8 & 7?
"""
def is_power_of_two(n):
    if n <= 0:  #_ n <= 0
        return False
    below = n - 1  #: {n} is {n:08b} in binary, and {below} is {below:08b}.
    both = n & below  #_ n & below #: AND removes the lowest 1 of {n}. What is left is {both:08b}.
    return both == 0  #_ both == 0 #: {"Nothing is left, so there was exactly one 1. Yes." if both == 0 else "Something is left, so there was more than one 1. No."}

# view: bits(n), bits(below), bits(both)
# demo: is_power_of_two(64)
# demo: is_power_of_two(72)
# test: is_power_of_two(1) is True
# test: is_power_of_two(16) is True
# test: is_power_of_two(3) is False
# test: is_power_of_two(0) is False

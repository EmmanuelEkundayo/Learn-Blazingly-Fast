"""
371. Sum of Two Integers
level: medium
pattern: Bit Manipulation
tags: bit-manipulation, math
lessons: bitmask-dp
name: XOR and carry
task: Add two whole numbers without using + or -.
idea: XOR adds without carrying, AND shifted left is the carry. Repeat with these two until there is no carry left.
eli5: Add two numbers on paper but first ignore all carries, then write the carries in a second line, and add that line in the same way.
time: O(32)
space: O(1)
brute: Count up one by one. | O(b) | O(1)
spot: Arithmetic without arithmetic operators | Addition bit by bit
trap: Python numbers have no fixed width, so cut off at 32 bits with a mask | A result above 2³¹ - 1 stands for a negative number
hint: Which operation gives 1 + 0 = 1, 0 + 1 = 1, 1 + 1 = 0? | When does a carry appear, and where does it go?
"""
def get_sum(a, b):
    mask = 0xFFFFFFFF
    while b:
        carry = (a & b) << 1  #_ (a & b) << 1 #: Both have a 1 in the same place: that gives a carry one place further left, {carry:b}.
        a, b = (a ^ b) & mask, carry & mask  #_ a ^ b #: Without the carries the sum is {a:b}. Add the carry {b:b} in the next round.
    return a if a < 2 ** 31 else a - 2 ** 32  #: No carry is left. The sum is {a}.

# view: bits(a), bits(b)
# demo: get_sum(11, 6)
# test: get_sum(1, 2) == 3
# test: get_sum(-2, 3) == 1
# test: get_sum(-5, -7) == -12
# test: get_sum(0, 0) == 0

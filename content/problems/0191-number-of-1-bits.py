"""
191. Number of 1 Bits
level: easy
pattern: Bit Manipulation
slug: number-of-1-bits
tags: bit-manipulation
lessons: bitmask-dp, fenwick-tree
name: Remove the last 1
task: How many ones does a whole number have in binary?
idea: n & (n - 1) removes the lowest 1 and leaves everything else. Count how often you can do that before nothing is left.
eli5: Blow out the candles on a cake one by one, always the one furthest to the right, and count your breaths.
time: O(number of ones)
space: O(1)
brute: Look at each of the 32 bits. | O(32) | O(1)
spot: Count or remove single bits | You want to skip the zeros
trap: n & (n - 1), with brackets | In languages with signed numbers use an unsigned shift for the simple version
hint: How do 1100 and 1011 differ? | What is left of 1100 & 1011?
"""
def hamming_weight(n):
    count = 0
    while n:
        below = n - 1  #: n is {n:08b}. One less is {below:08b}: the last 1 became 0 and everything right of it became 1.
        n = n & below  #_ n & below
        count += 1  #_ count += 1 #: AND keeps only what both share: {n:08b}. One 1 is gone, {count} so far.
    return count

# view: bits(n), bits(below), show(count=count)
# demo: hamming_weight(180)
# test: hamming_weight(11) == 3
# test: hamming_weight(128) == 1
# test: hamming_weight(0) == 0
# test: hamming_weight(2147483645) == 30

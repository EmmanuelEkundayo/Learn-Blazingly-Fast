"""
338. Counting Bits
level: easy
pattern: Bit Manipulation
tags: bit-manipulation, dynamic-programming
lessons: bitmask-dp, memoization-vs-tabulation
name: Half of it is known
task: For every number from 0 to n, count the ones in its binary form. Use linear time.
idea: Shifting a number to the right drops its last bit and gives a number whose count you already know. Add the dropped bit.
eli5: 13 in binary is 6 with one more digit at the end. If you know how many ones 6 has, just look at that last digit.
time: O(n)
space: O(1) besides the answer
brute: Count the bits of each number separately. | O(n log n) | O(1)
spot: Answers for all numbers up to n | Each number is a smaller one with one more bit
trap: i >> 1 and i // 2 are the same, and i & 1 is the last bit | The answer has n + 1 entries
hint: What do 6 (110) and 13 (1101) have in common? | What is different about them?
"""
def count_bits(n):
    ones = [0] * (n + 1)
    for i in range(1, n + 1):
        ones[i] = ones[i >> 1] + (i & 1)  #_ ones[i >> 1] + (i & 1) #: {i} is {i:b}. Without the last bit it is {i >> 1}, with {ones[i >> 1]} one{"s" if ones[i >> 1] != 1 else ""}. The last bit is {i & 1}: {ones[i]}.
    return ones  #_ ones

# view: row(ones, i=i, seen=i >> 1 if i else None), bits(i, n=4, label='i')
# demo: count_bits(9)
# test: count_bits(2) == [0, 1, 1]
# test: count_bits(5) == [0, 1, 1, 2, 1, 2]
# test: count_bits(0) == [0]

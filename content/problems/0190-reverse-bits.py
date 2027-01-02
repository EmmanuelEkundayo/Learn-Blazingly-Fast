"""
190. Reverse Bits
level: easy
pattern: Bit Manipulation
tags: bit-manipulation
lessons: bitmask-dp
task: Reverse the order of the 32 bits of a whole number.
idea: Take the last bit off the input and push it onto the end of the output, 32 times. The first bit taken ends up at the front.
eli5: Move a stack of cards one by one to a new stack, and the order is reversed.
time: O(32)
space: O(1)
brute: Write the number as text with 32 places and reverse it. | O(32) | O(32)
spot: Process a number bit by bit | Shift left to make room, shift right to throw away
trap: Do all 32 rounds even if the rest is 0, or leading zeros are lost | Shift the result before you add the bit
hint: How do you read the last bit of n? | How do you append a bit to a number?
prompt: Fill in the blanks so every test passes. The pictures use 8 bits, LeetCode uses 32.
"""
def reverse_bits(n, width=32):
    out = 0
    for _ in range(width):  #_ width
        bit = n & 1  #_ n & 1
        out = out << 1 | bit  #_ out << 1 | bit #: The last bit of n is {bit}. Shift out to the left and put the {bit} at its end.
        n >>= 1
    return out

# view: bits(n, hot=0), bits(out, hot=0)
# demo: reverse_bits(0b00010110, 8)
# test: reverse_bits(43261596) == 964176192
# test: reverse_bits(4294967293) == 3221225471
# test: reverse_bits(0) == 0
# test: reverse_bits(1) == 2147483648

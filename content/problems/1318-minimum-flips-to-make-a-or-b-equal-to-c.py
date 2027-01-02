"""
1318. Minimum Flips to Make a OR b Equal to c
level: medium
pattern: Bit Manipulation
tags: math
lessons: bitmask-dp
name: Bit by bit
task: Flip as few bits as possible in a and b, so that a OR b gives c.
idea: The bits don't influence each other, so handle them one by one. Where c has a 1, one of the two must be 1. Where c has a 0, both must be 0.
eli5: Two switches control one lamp, and either one turns it on. To turn the lamp on, press one switch. To turn it off, every switch that is on has to go.
time: O(number of bits)
space: O(1)
brute: Try all possible flips. | O(4^bits) | O(1)
spot: Operations on bits that don't affect their neighbours | Count the smallest number of changes
trap: If c has a 0 and both have a 1, that takes two flips | Look at all bits of the largest of the three numbers
hint: Look at a single bit. Which cases are there? | When does one position need two flips?
"""
def min_flips(a, b, c):
    flips = 0
    for bit in range(max(a, b, c).bit_length()):
        x, y, z = a >> bit & 1, b >> bit & 1, c >> bit & 1  #_ c >> bit & 1
        if z:
            need = 0 if x or y else 1  #_ 0 if x or y else 1
        else:
            need = x + y  #_ x + y
        flips += need  #: Bit {bit}: a has {x}, b has {y}, and c wants {z}. {f"That takes {need} flip{'s' * (need > 1)}." if need else "That fits already."}
    return flips

# view: bits(a, n=5, hot=bit), bits(b, n=5, hot=bit), bits(c, n=5, hot=bit), show(flips=flips)
# demo: min_flips(26, 11, 21)
# test: min_flips(2, 6, 5) == 3
# test: min_flips(4, 2, 7) == 1
# test: min_flips(1, 2, 3) == 0
# test: min_flips(8, 8, 0) == 2

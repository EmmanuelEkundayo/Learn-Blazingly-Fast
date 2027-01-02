"""
67. Add Binary
level: easy
pattern: Bit Manipulation
tags: string, math
lessons: bitmask-dp
name: Column by column
task: Two binary numbers are given as texts. Return their sum as a binary text.
idea: Add like on paper, from right to left. Each column holds two digits and a carry. What fits stays, the rest moves one column to the left.
eli5: It's like adding by hand, only that you already carry at two instead of ten.
time: O(n + m)
space: O(n + m)
brute: Turn both into numbers, add them and turn the sum back. | O(n + m) | O(n + m)
spot: Arithmetic on numbers that are texts | The numbers can be longer than any number type
trap: Don't forget the last carry | One text may be shorter than the other
hint: What is 1 + 1 in binary, and what do you carry? | Go on while there is a digit or a carry left.
"""
def add_binary(a, b):
    out, carry = "", 0
    i, j = len(a) - 1, len(b) - 1
    while i >= 0 or j >= 0 or carry:  #_ or carry
        here = carry
        if i >= 0:
            here += int(a[i])
        if j >= 0:
            here += int(b[j])
        out = str(here % 2) + out  #_ here % 2
        #: {a[i] if i >= 0 else 0} + {b[j] if j >= 0 else 0}{" + 1 carried" if carry else ""} = {here}. Write {here % 2}{" and carry 1" if here > 1 else ""}.
        carry = here // 2  #_ here // 2
        i, j = i - 1, j - 1
    return out

# draw: def line(text, n):
# draw:     return [c.strip() for c in text.rjust(n)]
# view: row(line(a, 6), label='a', hot=6 - len(a) + i), row(line(b, 6), label='b', hot=6 - len(b) + j), row(line(out, 6), label='sum', done=[6 - len(out)])
# demo: add_binary("10111", "1011")
# test: add_binary("11", "1") == "100"
# test: add_binary("1010", "1011") == "10101"
# test: add_binary("0", "0") == "0"
# test: add_binary("1111", "1") == "10000"

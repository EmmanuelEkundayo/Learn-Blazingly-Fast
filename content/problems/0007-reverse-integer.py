"""
7. Reverse Integer
level: medium
pattern: Math & Geometry
tags: math
lessons: radix-sort
task: Turn the digits of a whole number around and keep its sign. If the result does not fit into 32 bits with sign, return 0.
idea: The remainder by 10 takes the last digit off, and multiplying by 10 makes room for it at the end of the result.
eli5: Move cards from the top of one pile to another: the order turns around by itself.
time: O(log n), one step per digit
space: O(1)
brute: Turn it into text and reverse the text. | O(log n) | O(log n)
spot: Work with the digits of a number | % 10 and // 10 take numbers apart
trap: Keep the sign apart, because -7 % 10 is 3 in Python | Check the limit: from -2³¹ to 2³¹ - 1
hint: How do you get the last digit of 1234? | How do you append a digit to a number?
"""
def reverse(x):
    sign, rest, out = (-1 if x < 0 else 1), abs(x), 0  #: Put the sign aside and work with {rest}.
    while rest:
        digit = rest % 10  #_ rest % 10
        out = out * 10 + digit  #_ out * 10 + digit #: Take the last digit, {digit}, and append it: {out}.
        rest //= 10  #_ 10
    out *= sign
    return out if -2 ** 31 <= out < 2 ** 31 else 0  #: Put the sign back: {out}. {"That fits into 32 bits." if -2 ** 31 <= out < 2 ** 31 else "That does not fit into 32 bits, so return 0."}

# view: row(str(rest) if rest else None, label='rest', hot=len(str(rest)) - 1 if rest else None), row(str(abs(out)) if out else None, label='out', done=range(len(str(abs(out)))) if out else None)
# demo: reverse(-1230)
# test: reverse(123) == 321
# test: reverse(-123) == -321
# test: reverse(120) == 21
# test: reverse(1534236469) == 0

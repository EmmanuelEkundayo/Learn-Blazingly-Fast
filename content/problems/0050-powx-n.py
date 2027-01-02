"""
50. Pow(x, n)
level: medium
pattern: Math & Geometry
slug: powx-n
tags: math, recursion, bit-manipulation
lessons: rolling-hash
name: Repeated squaring
task: Compute x to the power of n for a whole number n, which can be negative, much faster than with n multiplications.
idea: Squaring doubles the power in one step: x, x², x⁴, x⁸. The bits of n say which of these to multiply together.
eli5: Folding paper: every fold doubles the layers. Ten folds give 1024 layers; you do not have to lay 1024 sheets on top of each other.
time: O(log n)
space: O(1)
brute: Multiply n times. | O(n) | O(1)
spot: The same operation is repeated a huge number of times | Halving the remaining work is possible
trap: A negative n means 1 divided by the result for -n | Anything to the power of 0 is 1
hint: How do you get x⁸ with three multiplications? | x¹³ = x⁸ · x⁴ · x. What does that have to do with 13 in binary?
"""
def my_pow(x, n):
    if n < 0:
        x, n = 1 / x, -n  #_ 1 / x, -n
    result = 1  #: {n} is {n:b} in binary. Each 1 says: multiply in this power of x.
    while n:
        if n & 1:  #_ n & 1
            result *= x  #: The last bit is 1, so multiply {x:g} in. The result is {result:g}.
        x *= x  #_ x *= x #: Square x: it is now {x:g}.
        n >>= 1
    return result

# view: bits(n, n=5), show(n=n, x=x, result=result)
# demo: my_pow(2, 13)
# test: my_pow(2.0, 10) == 1024.0
# test: my_pow(2.0, -2) == 0.25
# test: my_pow(3, 0) == 1
# test: my_pow(1, 2147483647) == 1

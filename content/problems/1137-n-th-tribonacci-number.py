"""
1137. N-th Tribonacci Number
level: easy
pattern: 1-D DP
tags: dynamic-programming, math
lessons: memoization-vs-tabulation
name: Keep the last three
task: The sequence begins with 0, 1, 1, and every further number is the sum of the three before it. Return the n-th number.
idea: To get the next number, you only need the last three. Keep these, and push them along by one in each step.
eli5: Three stones are in your hand. Add them up for a new stone, and drop the oldest one.
time: O(n)
space: O(1)
brute: Call the function three times for every number. | O(1.84ⁿ) | O(n)
spot: Every value depends on a few before it | The same as Fibonacci, with one more
trap: The first three numbers need no calculation | Counting starts at 0
hint: How many earlier numbers do you need? | How do a, b and c change when you go one step further?
"""
def tribonacci(n):
    if n < 3:
        return [0, 1, 1][n]  #_ [0, 1, 1][n]
    a, b, c = 0, 1, 1  #: Number 0, 1 and 2 of the sequence are given.
    for i in range(3, n + 1):  #_ range(3, n + 1)
        a, b, c = b, c, a + b + c  #_ b, c, a + b + c #: Number {i} is {a} + {b} + {c - a - b} = {c}.
    return c

# view: row([0, 1, 1, *trail(i, c).values()], label='T', hot=len(trail()) + 2 if i else None, seen=range(len(trail()) - 1, len(trail()) + 2) if i else None)
# demo: tribonacci(8)
# test: tribonacci(4) == 4
# test: tribonacci(25) == 1389537
# test: [tribonacci(n) for n in range(6)] == [0, 1, 1, 2, 4, 7]

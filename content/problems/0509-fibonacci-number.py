"""
509. Fibonacci Number
level: easy
pattern: 1-D DP
tags: dynamic-programming, recursion, math
lessons: memoization-vs-tabulation
name: Memoization
task: The Fibonacci numbers start with 0 and 1, and each further one is the sum of the two before it. Return number n.
idea: The direct recursion asks for the same numbers again and again. Write down every result the first time, and each number is worked out only once.
eli5: If a friend asks you 7 × 8 five times, you calculate it once and then read it from your notepad.
time: O(n)
space: O(n)
brute: Plain recursion without notes. | O(1.6ⁿ) | O(n)
spot: A recursive rule whose calls overlap | The simplest example of dynamic programming
trap: Check the notes before you calculate | Two variables are enough if you go from small to large
hint: How often does fib(5) ask for fib(2) without notes? | Where do you look before you start a calculation?
"""
def fib(n, memo=None):
    memo = {0: 0, 1: 1} if memo is None else memo  #_ 0: 0, 1: 1
    if n in memo:  #_ n in memo
        known = memo[n]  #: fib({n}) is in the notes: {memo[n]}. No work needed.
        return known
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)  #_ fib(n - 2, memo) #: fib({n}) = {memo[n - 1]} + {memo[n - 2]} = {memo[n]}. Write it down.
    return memo[n]

# view: bag(memo, hot=n), show(n=n)
# demo: fib(6)
# test: fib(2) == 1
# test: fib(4) == 3
# test: fib(0) == 0
# test: fib(50) == 12586269025

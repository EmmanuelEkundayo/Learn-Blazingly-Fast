"""
69. Sqrt(x)
level: easy
pattern: Binary Search
slug: sqrtx
tags: math
lessons: binary-search
task: Return the square root of a whole number, rounded down, without using a power or root function.
idea: Squares only grow, so "is m · m at most x?" is yes up to some m and no after it. Binary search finds the last yes.
eli5: You want the largest square of tiles you can lay with 27 tiles. Try 13 by 13: far too big. Try smaller, until one size fits and the next does not.
time: O(log x)
space: O(1)
brute: Try 1, 2, 3 and so on until the square is too large. | O(√x) | O(1)
spot: You need the largest value that still satisfies a condition | The condition flips only once
trap: In other languages m · m can overflow; compare m with x / m there | Remember the last value that worked instead of guessing at the end
hint: If 5 · 5 is at most 27, what do you know about 1 to 4? | What do you have to remember when a value works but a larger one might too?
"""
def my_sqrt(x):
    low, high, answer = 0, x, 0
    while low <= high:
        mid = (low + high) // 2
        if mid * mid <= x:  #_ mid * mid <= x
            answer = mid  #: {mid} × {mid} = {mid * mid} fits into {x}. Remember {mid} and try larger numbers.
            low = mid + 1  #_ mid + 1
        else:
            high = mid - 1  #: {mid} × {mid} = {mid * mid} is more than {x}. Try smaller numbers.
    return answer  #: Nothing is left to try. The largest number that worked is {answer}.

# view: row(range(x + 1), label='', low=low, mid=mid, high=high, done=answer, dim=[j for j in range(x + 1) if j < low or j > high]), show(x=x, answer=answer)
# demo: my_sqrt(18)
# test: my_sqrt(4) == 2
# test: my_sqrt(8) == 2
# test: my_sqrt(0) == 0
# test: my_sqrt(2147395599) == 46339

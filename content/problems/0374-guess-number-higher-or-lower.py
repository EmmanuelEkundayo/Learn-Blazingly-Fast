"""
374. Guess Number Higher or Lower
level: easy
pattern: Binary Search
tags: interactive
lessons: binary-search
name: Halve the range
task: Somebody has chosen a number from 1 to n. guess(x) tells you -1 if their number is smaller than x, 1 if it is larger, and 0 if x is right. Find the number.
idea: Always guess the middle. Whatever the answer is, half of the numbers are ruled out.
eli5: "I'm thinking of a number up to 100." Start with 50, and after seven guesses you have it for sure.
time: O(log n)
space: O(1)
brute: Ask 1, 2, 3 and so on. | O(n) | O(1)
spot: Every answer says "too high" or "too low" | The numbers are in order
trap: -1 means that the chosen number is smaller, not that your guess is | After a wrong guess, leave out the middle itself
hint: Which guess rules out the most numbers in any case? | Keep a lowest and a highest possible number.
"""
def guess_number(n):
    low, high = 1, n
    while low <= high:  #_ low <= high
        mid = (low + high) // 2  #_ (low + high) // 2
        answer = guess(mid)  #: Guess {mid}. The answer is {answer}: {"that's it!" if answer == 0 else "the number is smaller." if answer < 0 else "the number is larger."}
        if answer == 0:
            return mid
        if answer < 0:
            high = mid - 1  #_ mid - 1
        else:
            low = mid + 1

# setup: pick = 6
# setup: def guess(x):
# setup:     return (pick > x) - (pick < x)
# view: row(range(1, n + 1), label='numbers', low=low - 1, high=high - 1, mid=mid - 1, dim=[i for i in range(n) if i < low - 1 or i > high - 1])
# demo: pick = 11
# demo: guess_number(15)
# test: guess_number(10) == 6
# test: pick = 1; guess_number(1) == 1
# test: pick = 2; guess_number(2) == 2
# test: pick = 1702766719; guess_number(2126753390) == 1702766719

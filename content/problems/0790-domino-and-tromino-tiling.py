"""
790. Domino and Tromino Tiling
level: medium
pattern: 1-D DP
tags: dynamic-programming, math
lessons: memoization-vs-tabulation
name: A short rule for all endings
task: Fill a board of 2 × n with dominoes (2 fields) and L-shaped pieces (3 fields). Both may be turned. In how many ways can you do it, modulo 1,000,000,007?
idea: Look at the last piece that can't be split by a straight cut: one upright domino, two lying ones, or a longer block with two L-pieces, in two versions. Adding them up and comparing n with n - 1 leaves a short rule: twice the last value plus the one three back.
eli5: Look only at the end of the wall. There are few ways to finish it, and for the rest you already know the answer.
time: O(n)
space: O(n)
brute: Place pieces one by one in every possible way. | O(3ⁿ) | O(n)
spot: Count ways to fill a row | The possible endings lead to smaller boards
trap: L-pieces can form blocks of any length from 3 on | Take the remainder in every step
hint: In how many ways can the right end look? | Write the sum for n and for n - 1 below each other and subtract.
"""
def num_tilings(n):
    ways = [1, 1, 2]  #: An empty board can be filled in 1 way, width 1 in 1 way, and width 2 in 2 ways.
    for i in range(3, n + 1):
        ways.append((2 * ways[i - 1] + ways[i - 3]) % 1_000_000_007)  #_ 2 * ways[i - 1] + ways[i - 3] #: Width {i}: 2 × {ways[i - 1]} + {ways[i - 3]} = {ways[i]} ways.
    return ways[n]  #_ ways[n]

# view: row(ways, hot=i, seen=[i - 1, i - 3] if i else None)
# demo: num_tilings(7)
# test: num_tilings(3) == 5
# test: num_tilings(1) == 1
# test: num_tilings(4) == 11
# test: num_tilings(30) == 312342182

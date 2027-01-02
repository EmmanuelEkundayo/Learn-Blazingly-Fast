"""
198. House Robber
level: medium
pattern: 1-D DP
tags: dynamic-programming, array
lessons: memoization-vs-tabulation, dynamic-programming-knapsack
task: Houses in a row each hold some money. Taking from two neighbouring houses sets off the alarm. What is the most you can take?
idea: For each house there are two options: skip it and keep the best so far, or take it and add the best from two houses back. Keep the larger.
eli5: Walking past candy bowls you may not take from two in a row. At each bowl ask: is this one plus my best from two bowls ago better than what I already have?
time: O(n)
space: O(1)
brute: Try every set of houses without neighbours. | O(2ⁿ) | O(n)
spot: Take or skip, where taking blocks a neighbour | The best for the first i items follows from shorter beginnings
trap: Taking every second house is not always best: [5, 1, 1, 5] | When you take a house, add the best from two back, not one
hint: If you take house i, which house can you not take? | Which two numbers decide the best up to house i?
"""
def rob(money):
    before, best = 0, 0
    for i, m in enumerate(money):
        take, skip = before + m, best  #_ before + m
        before, best = best, max(take, skip)  #_ max(take, skip) #: House {i} holds {m}. Take it: {take - m} + {m} = {take}. Skip it: {skip}. The better one is {best}.
    return best

# view: row(money, i=i), row(list(trail(i, best, 'best').values()), label='best so far'), show(take=take, skip=skip)
# demo: rob([2, 7, 9, 3, 1, 8])
# test: rob([1, 2, 3, 1]) == 4
# test: rob([2, 7, 9, 3, 1]) == 12
# test: rob([5, 1, 1, 5]) == 10
# test: rob([4]) == 4

"""
746. Min Cost Climbing Stairs
level: easy
pattern: 1-D DP
tags: dynamic-programming
lessons: memoization-vs-tabulation
task: Every step of a staircase has a price you pay when you leave it. You move one or two steps up and may start on step 0 or 1. What is the cheapest way past the last step?
idea: Whoever stands on a step came from one of the two below it. Take the cheaper of the two, counting the price for leaving it.
eli5: Every stair charges a toll when you step off it. Write on each stair the least you could have paid to get there, and use the two stairs below to work it out.
time: O(n)
space: O(1)
brute: Try both moves from every step. | O(2ⁿ) | O(n)
spot: Cheapest way where each state is reached from a few others | Only the last two answers matter
trap: The goal lies one step behind the last price | Standing on step 0 or 1 costs nothing yet
hint: From where can you arrive at step i? | What do you pay when you come from step i - 2?
"""
def min_cost(cost):
    n = len(cost)
    pay = [0, 0]  #: You may start on step 0 or step 1, so getting there is free.
    for i in range(2, n + 1):  #_ n + 1
        one, two = pay[i - 1] + cost[i - 1], pay[i - 2] + cost[i - 2]  #_ pay[i - 2] + cost[i - 2]
        pay.append(min(one, two))  #_ min(one, two) #: To {"the top" if i == n else f"step {i}"}: from step {i - 1} it costs {one}, from step {i - 2} it costs {two}. Take {pay[i]}.
    return pay[n]

# view: row(cost, seen=[i - 1, i - 2] if i else None), row(pay, i=i)
# demo: min_cost([1, 9, 1, 2, 8, 1])
# test: min_cost([10, 15, 20]) == 15
# test: min_cost([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]) == 6
# test: min_cost([5, 3]) == 3

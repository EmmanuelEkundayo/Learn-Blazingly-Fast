"""
188. Best Time to Buy and Sell Stock IV
level: hard
pattern: 2-D DP
tags: array, dynamic-programming
lessons: memoization-vs-tabulation, dynamic-programming-knapsack
name: Two states per trade
task: You know a stock's price for every day. Buy and sell at most k times, and own one share at most. Find the largest profit.
idea: For every number of trades, keep the best amount with a share in hand and without one. Each price either improves them or not.
eli5: For each trade there are two boxes: "I own one" and "I have sold it". Every day you check all boxes once, from the first trade to the last.
time: O(n · k)
space: O(k)
brute: Try for every day to buy, sell or wait. | O(2ⁿ) | O(n)
spot: A limited number of actions | The number used so far belongs to the state
trap: A trade counts once, not for buying and again for selling | Before the first purchase, owning a share is impossible, not 0
hint: How did you solve it for two trades? | The t-th purchase is paid from the best result with t - 1 sales.
"""
def max_profit(k, prices):
    own = [float("-inf")] * (k + 1)
    free = [0] * (k + 1)
    for day, price in enumerate(prices):
        for t in range(1, k + 1):  #_ range(1, k + 1)
            own[t] = max(own[t], free[t - 1] - price)  #_ free[t - 1] - price
            free[t] = max(free[t], own[t] + price)  #_ own[t] + price
        #: Price {price}. With up to {k} trades you have at best {free[k]} without a share, and {max(own)} while you own one.
    return free[k]  #_ free[k]

# view: bars(prices, day=day), grid([own, free], rows=['own', 'free'], cols=[f'{t}×' for t in range(k + 1)])
# demo: max_profit(2, [3, 2, 6, 5, 0, 3])
# test: max_profit(2, [2, 4, 1]) == 2
# test: max_profit(2, [3, 2, 6, 5, 0, 3]) == 7
# test: max_profit(3, [1, 5, 2, 6, 3, 7]) == 12
# test: max_profit(1, [7, 1]) == 0

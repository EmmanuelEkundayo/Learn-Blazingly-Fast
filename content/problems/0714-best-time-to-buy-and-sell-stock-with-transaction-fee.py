"""
714. Best Time to Buy and Sell Stock with Transaction Fee
level: medium
pattern: 1-D DP
tags: array, dynamic-programming, greedy
lessons: kadanes-algorithm, memoization-vs-tabulation
name: Two states
task: You know a stock's price for every day. You may trade as often as you like, but every sale costs a fee. Own one share at most and find the largest profit.
idea: At the end of a day you either own a share or you don't. Keep the best amount for both, and see whether today's price improves them.
eli5: You have two notes: "my best with a share" and "my best without". Every evening you look at today's price and correct them if you can.
time: O(n)
space: O(1)
brute: Try for every day to buy, sell or wait. | O(2ⁿ) | O(n)
spot: Few states, and every day moves between them | A fee makes small rises worthless
trap: Pay the fee only once per trade | Taking every small rise no longer works
hint: Which two situations are possible in the evening? | How do you get from one to the other, and what does it cost?
"""
def max_profit(prices, fee):
    own, free = -prices[0], 0  #_ -prices[0], 0 #: Day 0: buy for {prices[0]} and have {own}, or stay at 0.
    for day in range(1, len(prices)):
        own = max(own, free - prices[day])  #_ free - prices[day]
        free = max(free, own + prices[day] - fee)  #_ own + prices[day] - fee #: Price {prices[day]}. Best with a share: {own}. Selling now would bring {own + prices[day] - fee}, so the best without one is {free}.
    return free

# view: bars(prices, day=day or 0), show(fee=fee, own=own, free=free)
# demo: max_profit([1, 3, 2, 8, 4, 9], 2)
# test: max_profit([1, 3, 2, 8, 4, 9], 2) == 8
# test: max_profit([1, 3, 7, 5, 10, 3], 3) == 6
# test: max_profit([5, 4], 1) == 0

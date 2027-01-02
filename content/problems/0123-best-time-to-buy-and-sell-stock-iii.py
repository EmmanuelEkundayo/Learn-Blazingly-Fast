"""
123. Best Time to Buy and Sell Stock III
level: hard
pattern: 1-D DP
tags: array, dynamic-programming
lessons: kadanes-algorithm, memoization-vs-tabulation
name: Four states
task: You know a stock's price for every day. Buy and sell at most twice, and own one share at most. Find the largest profit.
idea: There are four states, one after the other: first bought, first sold, second bought, second sold. For each, keep the best amount of money, and let every price try to improve it.
eli5: Four boxes stand in a row, and money moves from left to right. Each day you check whether today's price lets you put more into any box.
time: O(n)
space: O(1)
brute: Cut the days at every point and solve both parts with one trade each. | O(n²) | O(1)
spot: A fixed small number of trades | You are always in one of a few states
trap: Money after buying is negative at first | Buying and selling on the same day changes nothing, so the order of updates is fine
hint: What do you have to know about yesterday? List all situations you can be in. | The second purchase is paid from the profit of the first sale.
"""
def max_profit(prices):
    buy1 = buy2 = float("-inf")
    sell1 = sell2 = 0
    for day, price in enumerate(prices):
        buy1 = max(buy1, -price)  #_ -price
        sell1 = max(sell1, buy1 + price)  #_ buy1 + price
        buy2 = max(buy2, sell1 - price)  #_ sell1 - price
        sell2 = max(sell2, buy2 + price)  #_ buy2 + price #: Price {price}. Best after the first purchase {buy1}, the first sale {sell1}, the second purchase {buy2} and the second sale {sell2}.
    return sell2

# view: bars(prices, day=day), show(buy1=buy1, sell1=sell1, buy2=buy2, sell2=sell2)
# demo: max_profit([3, 5, 0, 3, 1, 4])
# test: max_profit([3, 3, 5, 0, 0, 3, 1, 4]) == 6
# test: max_profit([1, 2, 3, 4, 5]) == 4
# test: max_profit([7, 6, 4, 3, 1]) == 0
# test: max_profit([2, 9, 1, 8, 0, 5]) == 14

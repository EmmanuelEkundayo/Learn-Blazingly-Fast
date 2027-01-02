"""
121. Best Time to Buy and Sell Stock
level: easy
pattern: Sliding Window
tags: array, dynamic-programming
lessons: sliding-window, kadanes-algorithm
name: Lowest price so far
task: A list holds the price of a stock for each day. Buy on one day and sell on a later one. Return the largest possible profit, or 0 if prices only fall.
idea: If you sell today, the best day to have bought was the cheapest one so far. Carry that lowest price along and each day needs a single subtraction.
eli5: Walk along the price list with a sticky note showing the cheapest price you have passed. Each day ask: what if I sold now?
time: O(n)
space: O(1)
brute: Try every pair of a buying and a selling day. | O(n²) | O(1)
spot: You need the largest difference with the small value first | The best partner of an element lies among the ones before it
trap: The largest minus the smallest price is wrong when the smallest comes later | Return 0 rather than a loss
hint: If you must sell on day 5, when should you have bought? | Can you know the cheapest earlier price without searching for it again?
"""
def max_profit(prices):
    low, best = prices[0], 0  #: The cheapest price so far is the first one, {prices[0]}.
    for day, price in enumerate(prices):
        if price < low:
            low = price  #_ low = price #: {price} is cheaper than anything before. It is the new day to buy.
        else:
            best = max(best, price - low)  #_ price - low #: Selling at {price} after buying at {low} earns {price - low}. The best is {best}.
    return best

# view: bars(prices, day=day, goal=low, done=prices.index(low)), show(low=low, best=best)
# demo: max_profit([7, 2, 5, 3, 8, 1, 4])
# test: max_profit([7, 1, 5, 3, 6, 4]) == 5
# test: max_profit([7, 6, 4, 3, 1]) == 0
# test: max_profit([2, 4, 1]) == 2
# test: max_profit([3]) == 0

"""
122. Best Time to Buy and Sell Stock II
level: medium
pattern: Greedy
tags: array, dynamic-programming
lessons: kadanes-algorithm
name: Collect every rise
task: You know a stock's price for every day and may buy and sell as often as you like, but hold one share at most. Find the largest profit.
idea: A long climb is worth the same as all its daily steps together. So add up every rise from one day to the next and skip every fall.
eli5: Walking up a hill, you get a coin for every step up and lose nothing on the way down. Collect all the steps up.
time: O(n)
space: O(1)
brute: Try every way to buy, sell or wait. | O(2ⁿ) | O(n)
spot: Any number of trades, without fees | A total that splits into independent daily steps
trap: You don't need to find the lowest and highest points | With a fee or a waiting day this no longer works
hint: How much is buying on Monday and selling on Wednesday worth, in daily steps? | Which daily steps would you leave out?
"""
def max_profit(prices):
    profit = 0
    for day in range(1, len(prices)):
        gain = prices[day] - prices[day - 1]  #_ prices[day] - prices[day - 1]
        if gain > 0:  #_ gain > 0
            profit += gain  #_ profit += gain #: The price rises by {gain}. Take it, which makes {profit} in total.
        else:
            pass  #: The price {"falls by " + str(-gain) if gain else "does not change"}. Own no share on that day.
    return profit

# view: bars(prices, day=day, seen=day - 1 if day else None), show(gain=gain, profit=profit)
# demo: max_profit([7, 1, 5, 3, 4, 6, 2])
# test: max_profit([7, 1, 5, 3, 6, 4]) == 7
# test: max_profit([1, 2, 3, 4, 5]) == 4
# test: max_profit([7, 6, 4, 3, 1]) == 0
# test: max_profit([5]) == 0

"""
309. Best Time to Buy and Sell Stock with Cooldown
level: medium
pattern: 2-D DP
tags: dynamic-programming, array
lessons: memoization-vs-tabulation
name: Three states
task: You know the price of a stock for every day and may buy and sell as often as you like, one share at a time. After a sale you must wait a day before buying. What is the best profit?
idea: At the end of each day you are in one of three situations: holding a share, just sold, or resting. Each follows from yesterday's situations by one simple rule.
eli5: A board game with three squares and arrows between them. Every day you move one piece, and you write the best score on each square.
time: O(n)
space: O(1)
brute: Try buying, selling or waiting on every day. | O(3ⁿ) | O(n)
spot: A few situations with fixed rules for moving between them | Decisions today limit tomorrow's choices
trap: You can only buy out of "resting", not out of "sold" | Holding at the start is impossible: use minus infinity
hint: In which situations can you be in the evening? | From which situation of yesterday can you be holding a share today?
"""
def max_profit(prices):
    hold, sold, rest = float("-inf"), float("-inf"), 0  #: Before the first day you own nothing: resting with 0 is the only possibility.
    for day, price in enumerate(prices):
        hold, sold, rest = max(hold, rest - price), hold + price, max(rest, sold)  #_ max(hold, rest - price), hold + price, max(rest, sold) #: Price {price}. Holding a share: {hold}. Sold today: {sold if sold > float("-inf") else "not possible"}. Resting: {rest}.
    return max(sold, rest)  #_ sold, rest #: Without a share at the end, the best is {max(sold, rest)}.

# view: bars(prices, day=day), show(hold=hold, sold=sold, rest=rest)
# demo: max_profit([1, 2, 3, 0, 2])
# test: max_profit([1, 2, 3, 0, 2]) == 3
# test: max_profit([1]) == 0
# test: max_profit([5, 4, 3]) == 0
# test: max_profit([1, 4, 2, 7]) == 6

"""
518. Coin Change II
level: medium
pattern: 2-D DP
slug: coin-change-ii
tags: dynamic-programming
lessons: coin-change, knapsack-unbounded
task: In how many ways can you pay an amount with coins of given values, using each as often as you like? The order of the coins does not matter.
idea: Add the coins one kind at a time. For each amount, the ways without the new coin stay, and the ways that use it at least once come from the amount minus that coin.
eli5: First count how to pay with pennies only. Then allow nickels as well and see how many new ways appear, then dimes.
time: O(coins · amount)
space: O(amount)
brute: Try every combination. | exponential | O(amount)
spot: Count combinations rather than find the best one | Order must not count
trap: The coins must be the outer loop; the other way round 1 + 2 and 2 + 1 both count | There is one way to pay 0
hint: How many ways are there with only the first coin? | What changes when you allow one more kind of coin?
"""
def change(amount, coins):
    ways = [1] + [0] * amount  #_ 1 #: Without any coins you can only pay 0, and that in exactly one way.
    for coin in coins:
        for a in range(coin, amount + 1):  #_ coin, amount + 1
            ways[a] += ways[a - coin]  #_ ways[a - coin] #: With a {coin}: amount {a} can also end in a {coin}, which adds the {ways[a - coin]} way{"s" if ways[a - coin] != 1 else ""} to pay {a - coin}. Now {ways[a]}.
    return ways[amount]

# view: row(ways, a=a, seen=a - coin if a is not None else None), row(coins, hot=coins.index(coin) if coin else None)
# demo: change(5, [1, 2, 5])
# test: change(5, [1, 2, 5]) == 4
# test: change(3, [2]) == 0
# test: change(0, [7]) == 1
# test: change(500, [3, 5, 7, 8, 9, 10, 11]) == 35502874

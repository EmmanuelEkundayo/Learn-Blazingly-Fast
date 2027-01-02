"""
322. Coin Change
level: medium
pattern: 1-D DP
tags: dynamic-programming, breadth-first-search
lessons: coin-change, knapsack-unbounded
task: You have coins of certain values, as many of each as you like. What is the smallest number of coins that make up an amount? Return -1 if it cannot be done.
idea: Whatever the best solution for an amount is, it has a last coin. Take that away and the rest must be a best solution too. So try every coin as the last one.
eli5: To pay 11 with as few coins as possible, ask: if my last coin is a 5, how well can I pay 6? If it is a 2, how well can I pay 9?
time: O(amount · coins)
space: O(amount)
brute: Try every combination of coins. | O(coinsᵃᵐᵒᵘⁿᵗ) | O(amount)
spot: Smallest number of pieces that reach an exact total | Taking the largest coin first can fail: 6 from [1, 3, 4]
trap: Use infinity for "not possible", and turn it into -1 at the end | The amount 0 needs 0 coins
hint: If the last coin is a 5, which smaller amount do you have to pay first? | In which order do you fill in the amounts?
"""
def coin_change(coins, amount):
    best = [0] + [float("inf")] * amount  #: best[a] will be the fewest coins for the amount a. Zero needs no coins.
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a:  #_ coin <= a
                best[a] = min(best[a], best[a - coin] + 1)  #_ best[a - coin] + 1
        from_ = [a - c for c in coins if c <= a]  #: Amount {a}: one coin more than the best of {", ".join(f"{a - c} ({best[a - c]})" for c in coins if c <= a) or "nothing, no coin fits"}. That is {best[a] if best[a] < float("inf") else "not possible"}.
    return best[amount] if best[amount] < float("inf") else -1

# view: row(best, a=a, seen=from_), row(coins)
# demo: coin_change([1, 3, 4], 6)
# test: coin_change([1, 2, 5], 11) == 3
# test: coin_change([2], 3) == -1
# test: coin_change([1], 0) == 0
# test: coin_change([186, 419, 83, 408], 6249) == 20

"""
216. Combination Sum III
level: medium
pattern: Backtracking
tags: array, recursion
lessons: subset-sum, dfs-graph
task: Find all ways to choose k different numbers from 1 to 9 that add up to n.
idea: Choose in rising order, so that nothing appears twice. As soon as the smallest possible rest is too large, stop trying larger numbers.
eli5: Fill a bag with exactly three different weights that make 8 kilos. Start with the lightest, and if it's already too heavy, heavier ones won't help.
time: O(C(9, k) · k)
space: O(k)
brute: Go through all 512 selections of the nine numbers. | O(2⁹ · 9) | O(k)
spot: Choices with a fixed size and a fixed sum | Each number only once
trap: Both conditions must hold: the number of items and the sum | Go on with x + 1, not with x
hint: How do you make sure that 1 + 3 and 3 + 1 don't both appear? | You still need two numbers and have 3 left. Can you start with 2?
"""
def combination_sum3(k, n):
    out, chosen = [], []
    def extend(start, left):
        need = k - len(chosen)
        if need == 0:
            if left == 0:  #_ left == 0
                out.append(chosen[:])  #: {" + ".join(map(str, chosen))} = {n}. Save it.
            return
        for x in range(start, 10):
            if x * need > left:  #_ x * need > left
                break  #: {need} number{"s" * (need > 1)} from {x} up would make at least {x * need}, but only {left} is left. Go back.
            chosen.append(x)  #: Take {x}. {f"{left - x} is left for {need - 1} more" if need > 1 else "The sum fits" if left == x else f"The sum is {left - x} too small"}.
            extend(x + 1, left - x)  #_ x + 1, left - x
            chosen.pop()
    extend(1, n)
    return out

# view: row(range(1, 10), label='numbers', hot=x - 1, done=[c - 1 for c in chosen]), row(chosen), row(out), show(left=left)
# demo: combination_sum3(3, 8)
# test: combination_sum3(3, 7) == [[1, 2, 4]]
# test: combination_sum3(3, 9) == [[1, 2, 6], [1, 3, 5], [2, 3, 4]]
# test: combination_sum3(4, 1) == []
# test: combination_sum3(9, 45) == [[1, 2, 3, 4, 5, 6, 7, 8, 9]]

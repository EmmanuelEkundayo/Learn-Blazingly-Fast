"""
213. House Robber II
level: medium
pattern: 1-D DP
slug: house-robber-ii
tags: dynamic-programming, array
lessons: memoization-vs-tabulation
task: The same as House Robber, but the houses stand in a circle, so the first and the last one are neighbours too.
idea: The first and the last house can never both be taken. So solve the row without the last house and the row without the first one, and keep the better result.
eli5: At a round table, the first and the last seat touch. Pretend one of them is empty, then pretend the other one is, and compare.
time: O(n)
space: O(1)
brute: Try every set of houses without neighbours on the circle. | O(2ⁿ) | O(n)
spot: A circle instead of a line | One extra rule connects the two ends
trap: With a single house both shortened rows are empty, so handle that case | You do not have to decide which end is used; just leave one out
hint: Why can you never take both the first and the last house? | How can you use the solution for a row twice?
"""
def rob(money):
    def row_(houses):
        before = best = 0
        for i, m in enumerate(houses):
            before, best = best, max(best, before + m)  #_ max(best, before + m) #: {"Without the last house" if houses is first else "Without the first house"}: at the one with {m} the best is {best}.
        return best
    if len(money) == 1:  #_ len(money) == 1
        return money[0]
    first = money[:-1]
    a = row_(first)
    b = row_(money[1:])  #_ money[1:]
    return max(a, b)  #: Leaving out the last house gives {a}, leaving out the first gives {b}. Take {max(a, b)}.

# view: row(money, hot=(i if houses is first else i + 1) if houses is not None else None, bad=(len(money) - 1 if houses is first else 0) if houses is not None else None), show(best=best, a=a, b=b)
# demo: rob([6, 2, 3, 1, 9])
# test: rob([2, 3, 2]) == 3
# test: rob([1, 2, 3, 1]) == 4
# test: rob([7]) == 7
# test: rob([1, 2, 3]) == 3

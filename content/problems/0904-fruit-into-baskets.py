"""
904. Fruit Into Baskets
level: medium
pattern: Sliding Window
tags: array, hash-table
lessons: sliding-window
task: Trees in a row each carry one kind of fruit. You pick from neighbouring trees, one fruit each, but your two baskets hold one kind each. What is the most fruit you can pick?
idea: It asks for the longest stretch with at most two different values. Grow the window, and when a third kind shows up, shrink from the left until one kind has disappeared.
eli5: Walk along the trees with two baskets. When a third fruit appears, you have to empty one basket, and you drop fruit from the beginning of your walk until one kind is gone.
time: O(n)
space: O(1), at most three kinds at once
brute: Start at every tree and walk until a third kind appears. | O(n²) | O(1)
spot: Longest stretch with at most k different values | The story hides a plain window condition
trap: Delete a kind when its count reaches zero, or the number of kinds is wrong | Shrink with a loop: dropping one fruit may not be enough
hint: Restate the task without trees and baskets. | When the third kind arrives, how do you know you have dropped enough?
"""
def total_fruit(fruits):
    count, left, best = {}, 0, 0
    for right, kind in enumerate(fruits):
        count[kind] = count.get(kind, 0) + 1
        while len(count) > 2:  #_ len(count) > 2
            old = fruits[left]
            count[old] -= 1  #: Kind {kind} is a third kind. Drop one fruit of kind {old} from the left.
            if count[old] == 0:
                del count[old]  #_ del count[old]
            left += 1
        best = max(best, right - left + 1)  #: The window holds {right - left + 1} fruits of {len(count)} kind{"s" if len(count) > 1 else ""}. Best: {best}.
    return best

# view: row(fruits, left=left, right=right, seen=range(left, right + 1)), bag(count, hot=kind), show(best=best)
# demo: total_fruit([1, 2, 1, 3, 3, 1, 4])
# test: total_fruit([1, 2, 1]) == 3
# test: total_fruit([0, 1, 2, 2]) == 3
# test: total_fruit([1, 2, 3, 2, 2]) == 4

"""
1046. Last Stone Weight
level: easy
pattern: Heaps
tags: heap, simulation
lessons: heap-operations
task: From a pile of stones, always smash the two heaviest together. If they weigh the same both are gone, otherwise the difference stays as a new stone. What weighs the last stone, or 0 if none is left?
idea: You need the largest stone again and again while the pile changes: that is what a heap is for. Python only has a min-heap, so store the weights as negative numbers.
eli5: Two strongest wrestlers fight, the winner comes back tired. To pick the next pair you need a line that always puts the strongest in front.
time: O(n log n)
space: O(n)
brute: Sort the pile again after every smash. | O(n² log n) | O(1)
spot: Repeatedly take the largest element and put something back | The order changes while you work
trap: With negative numbers, popping gives the heaviest stone first | Do not push a stone of weight 0
hint: Which two stones do you need in each round? | How do you get a max-heap from a min-heap?
"""
from heapq import heapify, heappush, heappop

def last_stone_weight(stones):
    pile = [-s for s in stones]  #_ -s
    heapify(pile)  #: Build a heap of the weights. The heaviest, {-pile[0]}, is on top.
    while len(pile) > 1:
        a, b = -heappop(pile), -heappop(pile)
        if a > b:
            heappush(pile, b - a)  #_ b - a #: {a} against {b}: a stone of {a - b} is left and goes back.
        else:
            pass  #: {a} against {b}: both are gone.
    return -pile[0] if pile else 0  #: {"One stone is left: " + str(-pile[0]) if pile else "No stone is left"}.

# view: heap(pile, key=lambda s: -s, hot=0), row([-s for s in pile], label='heap')
# demo: last_stone_weight([2, 7, 4, 1, 8, 1])
# test: last_stone_weight([2, 7, 4, 1, 8, 1]) == 1
# test: last_stone_weight([1]) == 1
# test: last_stone_weight([3, 3]) == 0

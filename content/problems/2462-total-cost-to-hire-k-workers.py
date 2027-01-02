"""
2462. Total Cost to Hire K Workers
level: medium
pattern: Heaps
tags: array, two-pointers
lessons: heap-operations, two-pointers
name: One heap at each end
task: Workers stand in a row, each with a price. In every round you hire the cheapest among the first few and the last few of the row; on a tie, the one further left. Return the price of k workers.
idea: Keep a heap for each end. After every hire, refill that end from the middle until the two ends meet.
eli5: Two shop windows show the first and the last three offers. Buy the cheapest one you see, and the next offer from the storeroom takes its place.
time: O((k + c) log c) for c candidates per end
space: O(c)
brute: Search both ends for the cheapest worker in every round. | O(k · c) | O(n)
spot: Repeatedly take the smallest from a part that changes | The part lies at both ends
trap: No worker may be in both heaps, so stop when the ends meet | On a tie the left one wins
hint: Which worker becomes visible after you hired one from the left end? | How do you notice that nobody is left in the middle?
"""
from heapq import heappush, heappop

def total_cost(costs, k, candidates):
    left, right, total = [], [], 0
    i, j = 0, len(costs) - 1
    for _ in range(k):
        while len(left) < candidates and i <= j:  #_ i <= j
            heappush(left, costs[i])
            i += 1  #_ i += 1
        while len(right) < candidates and i <= j:
            heappush(right, costs[j])
            j -= 1
        #: Both ends are filled up. Choose between {left[0] if left else "nobody"} on the left and {right[0] if right else "nobody"} on the right.
        if not right or left and left[0] <= right[0]:  #_ left[0] <= right[0]
            total += heappop(left)  #: Hire from the left. The total is {total}.
        else:
            total += heappop(right)  #: Hire from the right. The total is {total}.
    return total

# view: row(costs, i=i if i <= j else None, j=j if i <= j else None, seen=[x for x in range(len(costs)) if x < i or x > j]), row(sorted(left), label='left'), row(sorted(right), label='right'), show(total=total)
# demo: total_cost([9, 12, 6, 2, 7, 3, 11, 20, 5], 4, 3)
# test: total_cost([17, 12, 10, 2, 7, 2, 11, 20, 8], 3, 4) == 11
# test: total_cost([1, 2, 4, 1], 3, 3) == 4
# test: total_cost([5], 1, 1) == 5

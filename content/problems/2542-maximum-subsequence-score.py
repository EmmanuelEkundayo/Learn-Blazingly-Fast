"""
2542. Maximum Subsequence Score
level: medium
pattern: Heaps
tags: array, greedy, sorting
lessons: heap-operations, priority-queue
name: Fix the minimum, keep the k largest
task: Two lists have equal length. Choose k positions. Your score is the sum of the chosen numbers of the first list, times the smallest chosen number of the second. Find the highest score.
idea: Go through the pairs from the largest second number to the smallest. The current one is then the minimum, and among all pairs so far you simply want the k largest first numbers.
eli5: A team is as fast as its slowest member. Set the slowest speed first, then take the k strongest people who are at least that fast.
time: O(n log n)
space: O(n)
brute: Try every choice of k positions. | O(C(n, k) · k) | O(k)
spot: A sum times a minimum | One of two values can be fixed by sorting
trap: Sort by the second list, downwards | Only score when there are exactly k numbers in the heap
hint: If you knew the minimum, which positions would you choose? | In which order do you have to go so that the current value is always the minimum?
"""
from heapq import heappush, heappop

def max_score(a, b, k):
    pairs = sorted(zip(b, a), reverse=True)  #_ reverse=True
    largest, total, best = [], 0, 0
    for i, (low, x) in enumerate(pairs):
        heappush(largest, x)
        total += x
        if len(largest) > k:
            total -= heappop(largest)  #_ heappop(largest)
        if len(largest) == k:
            best = max(best, total * low)  #_ total * low #: The minimum is {low}. The {k} largest numbers so far add up to {total}, and {total} × {low} = {total * low}. Best: {best}.
        else:
            pass  #: Take {x}. {k - len(largest)} more needed before there is a score.
    return best

# view: row([p for _, p in pairs], label='a', i=i), row([q for q, _ in pairs], label='b', i=i), heap(largest), show(total=total, best=best)
# demo: max_score([1, 3, 3, 2, 6], [2, 1, 3, 4, 2], 3)
# test: max_score([1, 3, 3, 2], [2, 1, 3, 4], 3) == 12
# test: max_score([4, 2, 3, 1, 1], [7, 5, 10, 9, 6], 1) == 30
# test: max_score([2, 1, 14, 12], [11, 7, 13, 6], 3) == 168

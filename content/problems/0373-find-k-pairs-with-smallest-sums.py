"""
373. Find K Pairs with Smallest Sums
level: medium
pattern: Heaps
tags: array, heap
lessons: k-way-merge, heap-operations
name: Merge sorted rows
task: Two lists are sorted. A pair takes one number from each. Return the k pairs with the smallest sums.
idea: Each number of the first list has a row of pairs that gets larger from left to right. Like with sorted lists, only the first open pair of each row can be the next smallest.
eli5: Several lines wait at a counter, each sorted by size. The smallest one overall always stands at the front of some line.
time: O(k log k)
space: O(k)
brute: Build all pairs and sort them. | O(n · m · log(n · m)) | O(n · m)
spot: The k smallest from sorted rows | Most of the table is never needed
trap: Don't put all pairs in the heap | After taking a pair, only its right neighbour is new
hint: Write the sums as a table. What do you know about every row? | Which pairs could be the smallest of all?
"""
from heapq import heapify, heappop, heappush

def k_smallest_pairs(a, b, k):
    front = [(x + b[0], i, 0) for i, x in enumerate(a[:k])]  #_ x + b[0], i, 0
    heapify(front)  #: Put the first pair of every row in the heap.
    out = []
    while front and len(out) < k:
        total, i, j = heappop(front)
        out.append([a[i], b[j]])  #: The smallest sum is {total}, from {a[i]} and {b[j]}. That is pair number {len(out)}.
        if j + 1 < len(b):  #_ j + 1 < len(b)
            heappush(front, (a[i] + b[j + 1], i, j + 1))  #_ a[i] + b[j + 1], i, j + 1 #: Its right neighbour {a[i]} + {b[j + 1]} = {a[i] + b[j + 1]} takes the free place in the heap.
    return out

# view: grid([[x + y for y in b] for x in a], rows=a, cols=b, hot=(i, j) if i is not None else None, seen=[(r, c) for _, r, c in front], done=[(a.index(x), b.index(y)) for x, y in out or []]), row([s for s, *_ in front], label='heap')
# demo: k_smallest_pairs([1, 7, 11], [2, 4, 6], 5)
# test: k_smallest_pairs([1, 7, 11], [2, 4, 6], 3) == [[1, 2], [1, 4], [1, 6]]
# test: k_smallest_pairs([1, 1, 2], [1, 2, 3], 2) == [[1, 1], [1, 1]]
# test: k_smallest_pairs([1, 2], [3], 3) == [[1, 3], [2, 3]]

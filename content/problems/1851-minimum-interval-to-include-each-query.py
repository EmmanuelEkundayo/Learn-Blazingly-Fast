"""
1851. Minimum Interval to Include Each Query
level: hard
pattern: Intervals
tags: array, binary-search, heap, sorting
lessons: heap-operations, priority-queue
name: Sorted questions and a heap
task: Given intervals and a list of numbers, find for each number the size of the smallest interval that contains it, or -1.
idea: Answer the numbers from small to large. Put every interval that has started into a heap ordered by size, and throw away the top as long as it has already ended.
eli5: At a market, stalls open and close. Walk through the day and keep the open stalls sorted by price; look at the cheapest one and cross it out if it has closed.
time: O((n + q) log n)
space: O(n + q)
brute: For each number, look at every interval. | O(n · q) | O(1)
spot: Many questions whose order you can choose | You need the smallest item that is still valid
trap: Remove expired intervals only when they are at the top | Put the answers back into the original order
hint: Does the order in which you answer matter? | If the questions are sorted, which intervals become available, and which expire?
"""
from heapq import heappush, heappop

def min_interval(intervals, queries):
    intervals.sort()
    answer, heap, i = {}, [], 0
    for q in sorted(queries):  #_ sorted(queries)
        while i < len(intervals) and intervals[i][0] <= q:  #_ intervals[i][0] <= q
            left, right = intervals[i]
            heappush(heap, (right - left + 1, right))  #_ right - left + 1 #: Question {q}: {left}–{right} has started. Put its size {right - left + 1} into the heap.
            i += 1
        while heap and heap[0][1] < q:  #_ heap[0][1] < q
            gone = heappop(heap)  #: The smallest one (size {gone[0]}) ended at {gone[1]}, before {q}. Throw it away.
        answer[q] = heap[0][0] if heap else -1  #: {f"The smallest interval that contains {q} has size {answer[q]}" if heap else f"No interval contains {q}"}.
    return [answer[q] for q in queries]

# view: spans(intervals, seen=range(i or 0), at=q), row([size for size, end in sorted(heap)], label='sizes in the heap'), bag(answer, hot=q)
# demo: min_interval([[1, 4], [2, 4], [3, 6], [4, 4]], [2, 3, 4, 5])
# test: min_interval([[1, 4], [2, 4], [3, 6], [4, 4]], [2, 3, 4, 5]) == [3, 3, 1, 4]
# test: min_interval([[2, 3], [2, 5], [1, 8], [20, 25]], [2, 19, 5, 22]) == [2, -1, 4, 6]
# test: min_interval([[5, 5]], [1]) == [-1]

"""
703. Kth Largest Element in a Stream
level: easy
pattern: Heaps
tags: heap, design
lessons: heap-operations, priority-queue
name: Small heap of size k
task: Numbers keep arriving. After each new one, report the k-th largest number so far.
idea: Only the k largest numbers can ever matter. Keep exactly those in a min-heap; the smallest of them, at the top, is the k-th largest overall.
eli5: A podium with k places. A newcomer who beats the weakest person on the podium takes that place. The weakest one on it is always number k.
time: O(log k) per number
space: O(k)
brute: Keep everything sorted and insert each number. | O(n) per number | O(n)
spot: "k-th largest" while data keeps coming in | Most numbers can be forgotten
trap: For the k largest you need a min-heap, not a max-heap | There can be fewer than k numbers at the beginning
hint: How many numbers do you have to remember at most? | Which of them has to go when a better one arrives?
"""
from heapq import heappush, heappop

class KthLargest:
    def __init__(self, k, nums):
        self.k, self.top = k, []
        for x in nums:
            self.add(x)

    def add(self, x):
        heappush(self.top, x)  #: {x} arrives and joins the heap.
        if len(self.top) > self.k:  #_ len(self.top) > self.k
            out = heappop(self.top)  #_ heappop(self.top) #: Only {self.k} places: the smallest, {out}, drops out. Number {self.k} is now {self.top[0]}.
        return self.top[0]  #_ self.top[0]

# view: heap(self.top, hot=0), row(self.top, label='heap'), show(k=self.k)
# demo: s = KthLargest(3, [4, 5, 8, 2])
# demo: s.add(3); s.add(6); s.add(9)
# test: s = KthLargest(3, [4, 5, 8, 2]); [s.add(x) for x in (3, 5, 10, 9, 4)] == [4, 5, 5, 8, 8]
# test: s = KthLargest(1, []); [s.add(x) for x in (-3, -2, -4, 0, 4)] == [-3, -2, -2, 0, 4]
# test: s = KthLargest(2, [7]); s.add(1) == 1

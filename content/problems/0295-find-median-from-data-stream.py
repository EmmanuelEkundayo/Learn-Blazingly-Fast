"""
295. Find Median from Data Stream
level: hard
pattern: Heaps
tags: heap, design
lessons: heap-operations, max-min-heap, priority-queue
name: Two heaps
task: Numbers keep arriving. At any moment you must be able to give the median of all numbers so far.
idea: Split the numbers into a small half and a large half. A max-heap shows the largest of the small ones, a min-heap the smallest of the large ones, and the median lies right there.
eli5: Two teams stand back to back: short people on the left with the tallest in front, tall people on the right with the shortest in front. The two in front are the middle of everybody.
time: O(log n) to add, O(1) for the median
space: O(n)
brute: Insert each number into a sorted list. | O(n) to add | O(n)
spot: You need the middle of data that keeps changing | Two halves with easy access to their borders
trap: Send every new number through the other heap, or a large number can end up in the small half | Let the small half be at most one larger
hint: Which one or two numbers decide the median? | How can you keep both halves the same size when a number arrives?
"""
from heapq import heappush, heappop

class MedianFinder:
    def __init__(self):
        self.small, self.large = [], []

    def add_num(self, x):
        heappush(self.small, -x)
        y = -heappop(self.small)
        heappush(self.large, y)  #: Add {x}: pass it through the small half. Its largest number, {y}, moves to the large half.
        if len(self.large) > len(self.small):  #_ len(self.large) > len(self.small)
            heappush(self.small, -heappop(self.large))  #_ -heappop(self.large) #: The large half got too big, so its smallest number, {-self.small[0]}, goes to the small half.

    def find_median(self):
        if len(self.small) > len(self.large):
            return -self.small[0]  #: There is an odd count, so the median is the largest of the small half: {-self.small[0]}.
        return (self.large[0] - self.small[0]) / 2  #_ self.large[0] - self.small[0] #: The median lies between {-self.small[0]} and {self.large[0]}.

# view: row(sorted(-v for v in self.small), label='small half', max=len(self.small) - 1), row(sorted(self.large), label='large half', min=0 if self.large else None)
# demo: m = MedianFinder()
# demo: for x in (5, 2, 9, 7, 1, 8): m.add_num(x)
# demo: m.find_median()
# test: m = MedianFinder(); m.add_num(1); m.add_num(2); m.find_median() == 1.5
# test: m = MedianFinder(); [m.add_num(x) for x in (1, 2, 3)]; m.find_median() == 2
# test: m = MedianFinder(); [m.add_num(x) for x in (6, 10, 2, 6, 5, 0, 6)]; m.find_median() == 6
# test: m = MedianFinder(); m.add_num(-1); m.find_median() == -1

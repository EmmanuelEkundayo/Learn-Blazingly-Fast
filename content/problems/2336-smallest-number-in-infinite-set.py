"""
2336. Smallest Number in Infinite Set
level: medium
pattern: Heaps
tags: design, hash-table
lessons: heap-operations, priority-queue
name: A counter and a heap of returns
task: A set holds all whole numbers from 1 upwards. Build it so that you can take out the smallest number and put a number back in.
idea: You can't store an endless set, but you can store what is special about it. Everything from a counter on is still untouched. Only numbers that came back go in a heap.
eli5: A ticket roll gives you the next number. Tickets that people return lie in a box, sorted. Look in the box first, then tear off a new one.
time: O(log n) per call
space: O(n) for the returned numbers
brute: Store the numbers 1 to 1000 and search for the smallest every time. | O(n) per call | O(n)
spot: An endless thing with only a few changes | Smallest first
trap: Ignore a number that is still in the set | Returned numbers are always smaller than the counter
hint: After five calls of pop, which numbers are still in the set? | Where do you keep the ones that were put back?
"""
from heapq import heappush, heappop

class SmallestInfiniteSet:
    def __init__(self):
        self.next, self.back = 1, []

    def pop_smallest(self):
        if self.back:  #_ self.back
            return heappop(self.back)  #: {self.back[0]} was put back and is smaller than {self.next}. Take it.
        self.next += 1  #_ self.next += 1 #: Nothing was put back. Take {self.next - 1} from the endless part, which now starts at {self.next}.
        return self.next - 1

    def add_back(self, num):
        if num < self.next and num not in self.back:  #_ num < self.next
            heappush(self.back, num)  #_ heappush(self.back, num) #: {num} had been taken out. Put it in the heap.
        else:
            pass  #: {num} is still in the set. Nothing to do.

# view: row([*range(1, self.next), *range(self.next, self.next + 3), '…'], label='numbers', dim=[x - 1 for x in range(1, self.next) if x not in self.back], done=[x - 1 for x in self.back]), row(self.back, label='heap'), show(next=self.next)
# demo: s = SmallestInfiniteSet()
# demo: [s.pop_smallest(), s.pop_smallest(), s.pop_smallest(), s.add_back(2), s.add_back(7), s.add_back(1), s.pop_smallest(), s.pop_smallest(), s.pop_smallest()]
# test: s = SmallestInfiniteSet(); [s.add_back(2), s.pop_smallest(), s.pop_smallest(), s.pop_smallest(), s.add_back(1), s.pop_smallest(), s.pop_smallest(), s.pop_smallest()] == [None, 1, 2, 3, None, 1, 4, 5]
# test: s = SmallestInfiniteSet(); s.pop_smallest(); s.add_back(1); s.add_back(1); [s.pop_smallest(), s.pop_smallest()] == [1, 2]
# test: s = SmallestInfiniteSet(); [s.pop_smallest() for _ in range(5)] == [1, 2, 3, 4, 5]

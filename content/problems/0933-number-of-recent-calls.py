"""
933. Number of Recent Calls
level: easy
pattern: Sliding Window
tags: queue, design
lessons: sliding-window, deque
name: Queue
task: Calls arrive with rising times in milliseconds. For each call, return how many came within the last 3000 milliseconds, including this one.
idea: Keep the calls in a queue. Times only grow, so once the oldest call is too old, it stays too old. Remove it from the front.
eli5: Parking tickets are valid for three hours. Put new ones at the end of the row, and throw away expired ones at the front.
time: O(1) per call on average
space: O(calls in 3000 ms)
brute: Keep all calls and count the recent ones every time. | O(n) per call | O(n)
spot: "Within the last …" | Things arrive in order and leave in the same order
trap: A call exactly 3000 ms ago still counts | Remove old calls before you count
hint: Can a call that is too old become interesting again? | At which end of the queue do the old ones stand?
"""
from collections import deque

class RecentCounter:
    def __init__(self):
        self.calls = deque()

    def ping(self, t):
        self.calls.append(t)  #_ self.calls.append(t) #: A call at {t}. Everything from {t - 3000} on still counts.
        while self.calls[0] < t - 3000:  #_ self.calls[0] < t - 3000
            self.calls.popleft()  #_ self.calls.popleft() #: The oldest one is too old. Remove it, {len(self.calls)} left.
        return len(self.calls)

# view: row(list(self.calls), label='calls', hot=len(self.calls) - 1), show(**{'counts from': t - 3000})
# demo: c = RecentCounter()
# demo: [c.ping(t) for t in [1, 100, 3001, 3002, 6500]]
# test: c = RecentCounter(); [c.ping(t) for t in [1, 100, 3001, 3002]] == [1, 2, 3, 3]
# test: c = RecentCounter(); [c.ping(t) for t in [10, 9000]] == [1, 1]
# test: RecentCounter().ping(5) == 1

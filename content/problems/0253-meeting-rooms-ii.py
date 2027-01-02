"""
253. Meeting Rooms II
level: medium
pattern: Intervals
slug: meeting-rooms-ii
premium: yes
tags: array, heap, sorting
lessons: heap-operations, priority-queue
name: Heap of end times
task: Given the start and end times of meetings, how many rooms are needed so that all can take place?
idea: Go through the meetings by start. If the room that becomes free first is already free, use it again; otherwise you need another room. A heap tells you which room that is.
eli5: At a hotel desk you keep the keys sorted by checkout time. When a guest arrives you only look at the earliest checkout: is that room free yet?
time: O(n log n)
space: O(n)
brute: For every moment, count the meetings that are running. | O(n · time) | O(1)
spot: How many things happen at the same time at most? | Resources are freed and used again
trap: A room can be reused at the exact moment a meeting ends | The size of the heap is the number of rooms in use
hint: When a meeting starts, which running meeting is the only one you need to look at? | How many rooms are in use at any moment?
"""
from heapq import heappush, heappop

def min_rooms(meetings):
    meetings.sort()
    ends = []
    for i, (start, end) in enumerate(meetings):
        if ends and ends[0] <= start:  #_ ends[0] <= start
            free = heappop(ends)  #_ heappop(ends)
            heappush(ends, end)  #: {start}–{end}: a room became free at {free}. Use it again until {end}.
        else:
            heappush(ends, end)  #: {start}–{end}: {"every room is busy" if len(ends) > 1 else "there is no room yet"}, so open room number {len(ends)}.
    return len(ends)  #_ len(ends)

# view: spans(meetings, hot=i, at=start), row(sorted(ends), label='rooms busy until')
# demo: min_rooms([[0, 30], [5, 10], [15, 20], [8, 14], [20, 25]])
# test: min_rooms([[0, 30], [5, 10], [15, 20]]) == 2
# test: min_rooms([[7, 10], [2, 4]]) == 1
# test: min_rooms([[1, 5], [2, 6], [3, 7]]) == 3
# test: min_rooms([]) == 0

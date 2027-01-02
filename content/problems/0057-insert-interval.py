"""
57. Insert Interval
level: medium
pattern: Intervals
tags: array
lessons: binary-search
task: A list of intervals is sorted and none of them overlap. Add a new one and join whatever overlaps now.
idea: The old intervals fall into three parts: those that end before the new one, those that overlap it, and those that start after it. Only the middle part is melted into the new one.
eli5: Squeeze a new meeting into a tidy calendar. Everything before and after stays; meetings it collides with become one long meeting.
time: O(n)
space: O(n)
brute: Add it, sort again and merge everything. | O(n log n) | O(n)
spot: The input is already sorted | One new element disturbs only a small region
trap: Let the new interval grow while you merge | If nothing overlaps, it must still be inserted in the right place
hint: How do you recognise intervals that lie completely before the new one? | What happens to the borders of the new interval when it meets another?
"""
def insert(intervals, new):
    out, i = [], 0
    start, end = new
    while i < len(intervals) and intervals[i][1] < start:  #_ intervals[i][1] < start
        out.append(intervals[i])  #: {intervals[i][0]}–{intervals[i][1]} ends before {start}. Keep it.
        i += 1
    while i < len(intervals) and intervals[i][0] <= end:  #_ intervals[i][0] <= end
        start, end = min(start, intervals[i][0]), max(end, intervals[i][1])  #_ min(start, intervals[i][0]), max(end, intervals[i][1]) #: {intervals[i][0]}–{intervals[i][1]} overlaps. The new one grows to {start}–{end}.
        i += 1
    out.append([start, end])  #: Nothing more overlaps. Put in {start}–{end}.
    return out + intervals[i:]

# view: spans([*intervals, [start, end]], hot=len(intervals), seen=i, out=out)
# demo: insert([[1, 2], [3, 5], [6, 7], [8, 10], [13, 16]], [4, 8])
# test: insert([[1, 3], [6, 9]], [2, 5]) == [[1, 5], [6, 9]]
# test: insert([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]) == [[1, 2], [3, 10], [12, 16]]
# test: insert([], [5, 7]) == [[5, 7]]
# test: insert([[3, 4]], [1, 2]) == [[1, 2], [3, 4]]

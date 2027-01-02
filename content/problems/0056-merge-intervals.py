"""
56. Merge Intervals
level: medium
pattern: Intervals
tags: array, sorting
lessons: binary-search
task: Join all intervals that overlap or touch, so that the result covers the same numbers with as few intervals as possible.
idea: Sorted by start, an interval can only overlap the last one in the result. So compare with that one alone: extend it or begin a new one.
eli5: Lay strips of tape along a ruler from left to right. If the next strip begins before the last one ends, they become one longer strip.
time: O(n log n)
space: O(n)
brute: Compare all pairs and merge until nothing changes. | O(n³) | O(n)
spot: Ranges that overlap | After sorting, only the newest result matters
trap: The new end is the larger of both ends: the last interval may contain the next one | Touching intervals such as [1, 4] and [4, 5] belong together
hint: In which order should you look at the intervals? | When do two intervals overlap if the first starts earlier?
"""
def merge(intervals):
    intervals.sort()  #: Sort by start.
    out = [intervals[0][:]]
    for i, (start, end) in enumerate(intervals[1:], 1):
        if start <= out[-1][1]:  #_ start <= out[-1][1]
            out[-1][1] = max(out[-1][1], end)  #_ max(out[-1][1], end) #: {start}–{end} begins before the last one ends. Join them: {out[-1][0]}–{out[-1][1]}.
        else:
            out.append([start, end])  #: {start}–{end} begins after the last one has ended. Start a new interval.
    return out

# view: spans(intervals, hot=i, out=out)
# demo: merge([[8, 10], [1, 3], [2, 6], [15, 18], [9, 12]])
# test: merge([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]]
# test: merge([[1, 4], [4, 5]]) == [[1, 5]]
# test: merge([[1, 9], [2, 3]]) == [[1, 9]]

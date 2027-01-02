"""
252. Meeting Rooms
level: easy
pattern: Intervals
premium: yes
tags: array, sorting
lessons: binary-search
task: Given the start and end times of meetings, can one person attend all of them?
idea: Sort by start. If there is a conflict at all, there is one between two neighbours, so each meeting only has to be compared with the one before.
eli5: Write the meetings in your diary in order of time. If any line begins before the line above it ends, you have a problem.
time: O(n log n)
space: O(1)
brute: Compare every pair of meetings. | O(n²) | O(1)
spot: Is there any overlap at all? | Sorting turns "any pair" into "neighbours"
trap: A meeting may start at the moment another one ends | The list may be empty
hint: After sorting, which meetings can be in conflict first? | What exactly makes two neighbours overlap?
"""
def can_attend(meetings):
    meetings.sort()  #_ meetings.sort() #: Sort the meetings by their start.
    for i in range(1, len(meetings)):
        if meetings[i][0] < meetings[i - 1][1]:  #_ meetings[i][0] < meetings[i - 1][1]
            return False  #: {meetings[i][0]}–{meetings[i][1]} starts before {meetings[i - 1][0]}–{meetings[i - 1][1]} is over. Conflict!
        ok = i  #: {meetings[i][0]}–{meetings[i][1]} starts after the one before has ended. Fine.
    return True

# view: spans(meetings, hot=i, seen=i - 1 if i else None, done=trail(ok))
# demo: can_attend([[9, 10], [13, 15], [7, 8], [10, 12], [14, 16]])
# test: can_attend([[0, 30], [5, 10], [15, 20]]) is False
# test: can_attend([[7, 10], [2, 4]]) is True
# test: can_attend([[1, 2], [2, 3]]) is True
# test: can_attend([]) is True

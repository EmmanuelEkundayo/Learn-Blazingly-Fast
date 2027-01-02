"""
1732. Find the Highest Altitude
level: easy
pattern: Arrays & Hashing
tags: array, prefix-sum
lessons: prefix-sum
name: Running sum
task: A cyclist starts at height 0. A list says how much each part of the tour goes up or down. Return the greatest height on the tour.
idea: The height after each part is the sum of all changes so far. Keep that sum and remember its largest value.
eli5: Walk up and down a staircase and count: two up, one down. Remember the highest step you have stood on.
time: O(n)
space: O(1)
brute: Add up the changes from the start again for every part. | O(n²) | O(1)
spot: Changes are given, but the state is asked | A sum that grows step by step
trap: The start at height 0 counts as well | The largest gain is not the highest point
hint: How do you get the height after the third part? | What can you reuse from the part before?
"""
def largest_altitude(gain):
    height = best = 0  #_ height = best = 0 #: The tour starts at height 0.
    for i, g in enumerate(gain):
        height += g  #_ height += g
        best = max(best, height)  #_ max(best, height) #: {g:+d} leads to height {height}. The highest so far is {best}.
    return best

# view: row(gain, i=i), bars([0, *trail(i, height).values()], label='height', hot=len(trail())), show(best=best)
# demo: largest_altitude([2, 1, -2, 4, -1, 1])
# test: largest_altitude([-5, 1, 5, 0, -7]) == 1
# test: largest_altitude([-4, -3, -2, -1, 4, 3, 2]) == 0
# test: largest_altitude([3]) == 3

"""
605. Can Place Flowers
level: easy
pattern: Greedy
tags: array
lessons: kadanes-algorithm
name: Plant as early as possible
task: In a row of plots, 1 means planted and 0 empty. Flowers must not stand next to each other. Can you plant n more?
idea: Walk from left to right and plant wherever it is allowed. Planting as early as possible never takes away more room than planting later.
eli5: Fill a bench where nobody wants a direct neighbour. If you take the first free seat each time, most people get to sit.
time: O(n)
space: O(1)
brute: Try every choice of n plots. | O(2ⁿ) | O(n)
spot: Place as many as possible with a minimum distance | The earliest choice never blocks a better one
trap: At the edges there is only one neighbour | Mark a plot as planted, or you plant next to it
hint: What must be true for a plot, and for the plots beside it? | Is there ever a reason to skip a plot that is allowed?
"""
def can_place_flowers(bed, n):
    for i in range(len(bed)):
        left = i == 0 or bed[i - 1] == 0  #_ i == 0
        right = i == len(bed) - 1 or bed[i + 1] == 0
        if bed[i] == 0 and left and right:
            bed[i] = 1  #_ bed[i] = 1
            n -= 1  #: Plot {i} and its neighbours are empty. Plant here, {max(n, 0)} to go.
        else:
            pass  #: Plot {i} {"is already planted" if bed[i] else "has a flower next to it"}.
    return n <= 0  #_ n <= 0

# view: row(bed, i=i, done=[j for j, v in enumerate(bed) if v]), show(n=n)
# demo: can_place_flowers([1, 0, 0, 0, 1, 0, 0], 2)
# test: can_place_flowers([1, 0, 0, 0, 1], 1) is True
# test: can_place_flowers([1, 0, 0, 0, 1], 2) is False
# test: can_place_flowers([0], 1) is True
# test: can_place_flowers([0, 0, 1, 0, 0], 2) is True

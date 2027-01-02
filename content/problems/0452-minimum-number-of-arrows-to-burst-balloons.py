"""
452. Minimum Number of Arrows to Burst Balloons
level: medium
pattern: Intervals
tags: array, greedy, sorting
lessons: kadanes-algorithm
name: Earliest end first
task: Balloons hang on a wall, each covering a range from left to right. An arrow shot straight up at x bursts every balloon whose range contains x. How few arrows are enough?
idea: The balloon that ends first must be hit by some arrow, and its right edge is the best spot: no other spot on it hits more of the later balloons.
eli5: You have to nail down overlapping strips of paper. Put the nail at the end of the strip that ends first, and it catches as many others as possible.
time: O(n log n)
space: O(1)
brute: Try arrows at every position. | exponential | O(n)
spot: Cover all ranges with as few points as possible | The first end is a deadline
trap: A balloon that only touches the arrow bursts as well | Sort by end, not by start
hint: Consider the balloon that ends first. Where would you hit it? | Which balloons does that arrow burst too?
"""
def min_arrows(balloons):
    balloons.sort(key=lambda b: b[1])  #_ b[1] #: Sort the balloons by their right edge.
    arrows, at = 0, float("-inf")
    for i, (left, right) in enumerate(balloons):
        if left > at:  #_ left > at
            arrows += 1
            at = right  #_ right #: {left}–{right} is still whole. Shoot arrow number {arrows} at its right edge, {at}.
        else:
            hit = i  #: {left}–{right} contains {at}, so the last arrow already burst it.
        hit = i
    return arrows

# view: spans(balloons, hot=i, done=trail(hit), at=at if at is not None and at > float('-inf') else None), show(arrows=arrows)
# demo: min_arrows([[10, 16], [2, 8], [1, 6], [7, 12]])
# test: min_arrows([[10, 16], [2, 8], [1, 6], [7, 12]]) == 2
# test: min_arrows([[1, 2], [3, 4], [5, 6], [7, 8]]) == 4
# test: min_arrows([[1, 2], [2, 3], [3, 4], [4, 5]]) == 2

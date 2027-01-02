"""
11. Container With Most Water
level: medium
pattern: Two Pointers
tags: array, greedy
lessons: two-pointers
task: Each number in a list is the height of a wall standing on a line. Pick two walls that, together with the ground, hold the most water, and return that amount.
idea: The shorter wall decides how high the water goes. Start with the widest pair; the shorter wall can never do better with a closer partner, so it is the one to replace.
eli5: Two people hold a blanket full of water by its ends. The shorter person sets the level, so only swapping the shorter one for somebody taller can help.
time: O(n)
space: O(1)
brute: Measure every pair of walls. | O(n²) | O(1)
spot: The result depends on a distance and on the smaller of two values | You can prove that one of the two ends is finished
trap: The height is the minimum of the two walls, not the maximum | Moving the taller wall can never improve anything: the width shrinks and the level does not rise
hint: Which pair is the widest? | You lose width at every move. Which wall is the only one that could make up for it?
"""
def max_area(height):
    left, right = 0, len(height) - 1
    best = 0
    while left < right:
        level = min(height[left], height[right])  #_ min(height[left], height[right])
        water = level * (right - left)  #_ right - left
        best = max(best, water)  #: Level {level} times width {right - left} is {water}. The best so far is {best}.
        if height[left] < height[right]:  #_ height[left] < height[right]
            left += 1  #: The left wall was the shorter one. With any closer partner it holds even less, so move on.
        else:
            right -= 1  #: The right wall was not taller than the left one, so move it inward.
    return best

# view: bars(height, left=left, right=right, goal=min(height[left], height[right])), show(water=water, best=best)
# demo: max_area([1, 8, 6, 2, 5, 4, 8, 3, 7])
# test: max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]) == 49
# test: max_area([1, 1]) == 1
# test: max_area([4, 3, 2, 1, 4]) == 16

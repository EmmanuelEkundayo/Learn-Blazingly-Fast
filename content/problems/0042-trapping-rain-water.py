"""
42. Trapping Rain Water
level: hard
pattern: Two Pointers
tags: array, stack, dynamic-programming
lessons: two-pointers, monotonic-stack, prefix-sum
task: The numbers in a list are the heights of blocks standing side by side. Work out how much rain stays between them.
idea: Water above a block rises to the lower of the highest wall on its left and the highest on its right. Move in from the side whose highest wall is lower: for that side the level is already certain.
eli5: Every puddle is as deep as its lower rim. If the rim on your side is lower than one you already know on the other side, you can measure your puddle right away.
time: O(n)
space: O(1)
brute: For every block, search both sides for the highest wall. | O(n²) | O(1)
spot: Each position depends on the maximum on its left and on its right | The smaller of two limits decides
trap: Update the side's maximum before subtracting the block, and the amount is never negative | Compare the two maxima, not the two blocks at the pointers alone
hint: What decides the water level above a single block? | If you know a wall of 7 on the right and the left maximum is 3, do you need to look further right?
"""
def trap(height):
    left, right = 0, len(height) - 1
    high_l, high_r, water = 0, 0, 0
    while left <= right:
        if high_l <= high_r:  #_ high_l <= high_r
            high_l = max(high_l, height[left])
            water += high_l - height[left]  #_ high_l - height[left] #: The left side is the lower rim. Level {high_l} above a block of {height[left]} holds {high_l - height[left]}.
            left += 1
        else:
            high_r = max(high_r, height[right])
            water += high_r - height[right]  #: The right side is the lower rim. Level {high_r} above a block of {height[right]} holds {high_r - height[right]}.
            right -= 1
    return water

# view: bars(height, left=left, right=right, done=[j for j in range(len(height)) if j < left or j > right]), show(high_l=high_l, high_r=high_r, water=water)
# demo: trap([3, 0, 2, 0, 4, 1, 2])
# test: trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) == 6
# test: trap([4, 2, 0, 3, 2, 5]) == 9
# test: trap([1, 2, 3]) == 0
# test: trap([]) == 0

"""
1493. Longest Subarray of 1's After Deleting One Element
level: medium
pattern: Sliding Window
tags: array
lessons: sliding-window
slug: longest-subarray-of-1s-after-deleting-one-element
name: A window with one zero
task: A list holds zeros and ones. Delete exactly one item. How long is the longest run of ones you can get?
idea: Deleting a zero joins the ones on both sides of it. So look for the longest window with at most one zero. One item of it is always deleted.
eli5: A chain of white beads has black ones in between. You may take out one bead. Find the stretch with only a single black bead.
time: O(n)
space: O(1)
brute: Delete every item once and measure the longest run. | O(n²) | O(1)
spot: The longest part with at most k exceptions | Delete one to join two
trap: If there are only ones, you still have to delete one | The length is right - left, not one more
hint: Which item would you like to delete? | How many zeros may the window hold?
"""
def longest_subarray(nums):
    left = zeros = best = 0
    for right, x in enumerate(nums):
        zeros += x == 0  #_ x == 0
        while zeros > 1:  #_ zeros > 1
            zeros -= nums[left] == 0
            left += 1  #_ left += 1
        best = max(best, right - left)  #_ right - left #: The window holds {zeros} zero{"s" * (zeros != 1)}. Take one item out and its length is {right - left}. Best: {best}.
    return best

# view: row(nums, left=left, right=right, seen=range(left or 0, (right or 0) + 1)), show(zeros=zeros, best=best)
# demo: longest_subarray([0, 1, 1, 0, 1, 1, 1, 0, 1])
# test: longest_subarray([1, 1, 0, 1]) == 3
# test: longest_subarray([0, 1, 1, 1, 0, 1, 1, 0, 1]) == 5
# test: longest_subarray([1, 1, 1]) == 2
# test: longest_subarray([0, 0]) == 0

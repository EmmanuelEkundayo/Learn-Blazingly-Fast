"""
1004. Max Consecutive Ones III
level: medium
pattern: Sliding Window
tags: array, binary
lessons: sliding-window
task: A list holds zeros and ones. You may turn at most k zeros into ones. How long can the longest run of ones get?
idea: Turn the question around: find the longest stretch with at most k zeros in it. Count the zeros in a window and move the left edge whenever there are too many.
eli5: Find the longest stretch of street you can light up when you have only k spare bulbs for the broken lamps.
time: O(n)
space: O(1)
brute: From every start, walk until k + 1 zeros were met. | O(n²) | O(1)
spot: A stretch with at most k bad elements | Nothing really has to be changed, only counted
trap: Do not modify the list; counting zeros is enough | k may be 0, and then it is simply the longest run of ones
hint: If you may flip k zeros, what may a good stretch contain? | Which one number do you need to know about the window?
"""
def longest_ones(nums, k):
    left = zeros = best = 0
    for right, x in enumerate(nums):
        zeros += x == 0
        while zeros > k:  #_ zeros > k
            zeros -= nums[left] == 0  #_ nums[left] == 0
            left += 1  #: That is one zero too many. Move the left edge past the {nums[left - 1]}.
        best = max(best, right - left + 1)  #: The window holds {zeros} zero{"s" if zeros != 1 else ""}, and {k} are allowed. Length {right - left + 1}, best {best}.
    return best

# view: row(nums, left=left, right=right, seen=range(left, right + 1)), show(k=k, zeros=zeros, best=best)
# demo: longest_ones([1, 0, 1, 1, 0, 0, 1, 1, 1], 2)
# test: longest_ones([1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2) == 6
# test: longest_ones([0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3) == 10
# test: longest_ones([0, 0], 0) == 0

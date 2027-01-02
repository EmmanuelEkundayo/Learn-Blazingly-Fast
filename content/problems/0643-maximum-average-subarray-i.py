"""
643. Maximum Average Subarray I
level: easy
pattern: Sliding Window
tags: array
lessons: sliding-window
name: Window of fixed size
task: Find the k neighbouring numbers in a list that have the largest average, and return that average.
idea: The largest average belongs to the largest sum. Moving the window one step adds one number and removes one, so there is no need to add up again.
eli5: You look at the train through a window that shows k wagons. When it moves one wagon on, you only count the one that appears and the one that disappears.
time: O(n)
space: O(1)
brute: Add up every stretch of k numbers. | O(n · k) | O(1)
spot: The stretch has a fixed length k | The value of a window can be updated from the one before
trap: Start the best with the first window, not with 0, since all sums may be negative | Divide only once, at the end
hint: How do the sums of two neighbouring windows differ? | Which number leaves when number i enters?
"""
def find_max_average(nums, k):
    total = sum(nums[:k])
    best = total  #: The first window of {k} adds up to {total}.
    for i in range(k, len(nums)):
        total += nums[i] - nums[i - k]  #_ nums[i] - nums[i - k] #: {nums[i]} comes in and {nums[i - k]} drops out. The new sum is {total}.
        best = max(best, total)
    return best / k  #_ best / k #: The best sum is {best}, which is an average of {best / k:g}.

# view: row(nums, hot=i, seen=range(i - k + 1, i) if i else range(k), dim=i - k if i else None), show(total=total, best=best)
# demo: find_max_average([1, 12, -5, -6, 50, 3], 4)
# test: find_max_average([1, 12, -5, -6, 50, 3], 4) == 12.75
# test: find_max_average([5], 1) == 5.0
# test: find_max_average([-3, -1, -2], 2) == -1.5

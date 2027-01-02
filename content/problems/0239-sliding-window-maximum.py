"""
239. Sliding Window Maximum
level: hard
pattern: Sliding Window
tags: array, queue, monotonic-queue
lessons: sliding-window-max, monotonic-queue, deque
name: Monotonic queue
task: A window of k numbers slides over a list one step at a time. Return the largest number in the window at every stop.
idea: When a larger number enters, all smaller ones before it can never be the maximum again. Throw them out, and the queue stays sorted with the current maximum at its front.
eli5: In a queue of job candidates, as soon as someone better and younger arrives, everybody weaker in front goes home. The one at the front is always the best of those left.
time: O(n)
space: O(k)
brute: Search each window for its maximum. | O(n · k) | O(1)
spot: You need the maximum or minimum of every window | An element can be ruled out for good by a later one
trap: Store positions rather than values, or you cannot tell when the front leaves the window | Every number enters and leaves the queue at most once, so the inner loop does not make it O(n · k)
hint: If 5 is standing behind 3 in the window, can 3 ever be the answer again? | How do you notice that the maximum has slid out of the window?
"""
from collections import deque

def max_sliding_window(nums, k):
    queue, out = deque(), []  #: The queue will hold positions, and their numbers will go down from front to back.
    for i, x in enumerate(nums):
        while queue and nums[queue[-1]] <= x:  #_ nums[queue[-1]] <= x
            gone = nums[queue.pop()]  #: {gone} is not larger than {x} and leaves the window earlier. It can never be the maximum, so throw it out.
        queue.append(i)
        if queue[0] <= i - k:  #_ i - k
            queue.popleft()
        if i >= k - 1:
            out.append(nums[queue[0]])  #_ nums[queue[0]] #: The window ends at {x}. Its maximum is the front of the queue, {nums[queue[0]]}.
    return out

# view: row(nums, i=i, seen=range(max(0, i - k + 1), i)), row([nums[j] for j in queue], label='queue', done=0), row(out)
# demo: max_sliding_window([1, 3, 2, 5, 4, 1, 2], 3)
# test: max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7]
# test: max_sliding_window([1], 1) == [1]
# test: max_sliding_window([9, 8, 7, 6], 2) == [9, 8, 7]
# test: max_sliding_window([4, 4, 4], 2) == [4, 4]

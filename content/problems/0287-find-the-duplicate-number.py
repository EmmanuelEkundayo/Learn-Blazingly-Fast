"""
287. Find the Duplicate Number
level: medium
pattern: Linked List
tags: array, two-pointers, binary-search
lessons: fast-slow-pointers, cycle-detection
name: The list as a chain
task: A list of n + 1 numbers contains only values from 1 to n, so at least one repeats. Find the repeated one without changing the list and with constant extra space.
idea: Read nums[i] as "go to index nums[i]". Two places with the same value lead to the same index, so the path runs into a circle whose entrance is the repeated number.
eli5: Every room has a note saying which room to visit next. If two notes name the same room, you will end up walking in circles, and the circle starts at that room.
time: O(n)
space: O(1)
brute: Keep the numbers you have seen in a set. | O(n) | O(n)
spot: Values are valid indices of the same list | You may neither change the input nor use extra memory
trap: Start at index 0: no value is 0, so it is never inside the circle | Move by value: slow = nums[slow], not slow + 1
hint: What kind of path do you get if each value names the next index? | How did you find the entrance of the circle in Linked List Cycle II?
"""
def find_duplicate(nums):
    slow = fast = 0
    while True:
        slow = nums[slow]  #_ nums[slow]
        fast = nums[nums[fast]]  #_ nums[nums[fast]] #: slow follows one arrow to index {slow}, fast follows two to index {fast}.
        if slow == fast:
            break
    slow = 0  #: They met at index {fast}. Put slow back at the start; now both follow one arrow at a time.
    while slow != fast:
        slow, fast = nums[slow], nums[fast]  #: slow is at index {slow}, fast at index {fast}.
    return slow  #: Both arrive at {slow}: two places point there, so {slow} is the repeated number.

# view: row(nums, slow=slow, fast=fast), net(len(nums), [(i, v) for i, v in enumerate(nums)], directed=True, hot=slow, seen=fast)
# demo: find_duplicate([1, 3, 4, 2, 5, 3])
# test: find_duplicate([1, 3, 4, 2, 2]) == 2
# test: find_duplicate([3, 1, 3, 4, 2]) == 3
# test: find_duplicate([3, 3, 3, 3, 3]) == 3

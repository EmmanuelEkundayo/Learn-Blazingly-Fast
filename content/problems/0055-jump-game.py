"""
55. Jump Game
level: medium
pattern: Greedy
tags: array, dynamic-programming
lessons: kadanes-algorithm
name: Farthest reach
task: Each number says how far you may jump at most from that place. Starting at the first place, can you get to the last?
idea: It does not matter how you got somewhere, only how far you can get. Walk along and keep the farthest place in reach; if you ever stand beyond it, you are stuck.
eli5: Stepping stones, each with a spring. Keep a flag at the farthest stone you could reach. As long as the flag is ahead of you, go on.
time: O(n)
space: O(1)
brute: Try every jump from every place. | O(2ⁿ) | O(n)
spot: Only "can it be reached" is asked, not how | One number sums up all earlier choices
trap: A zero is only a problem if nothing jumps over it | Check whether the place is in reach before you use its jump
hint: If place 5 can be reached, what about places 1 to 4? | What is the one thing you need to remember while walking?
"""
def can_jump(nums):
    far = 0
    for i, jump in enumerate(nums):
        if i > far:  #_ i > far
            return False  #: Place {i} is beyond {far}, the farthest place we can reach. Stuck.
        far = max(far, i + jump)  #_ i + jump #: From place {i} we can jump to {i + jump}. The farthest reach is {far}.
    return True

# view: row(nums, i=i, seen=range(far + 1), far=min(far, len(nums) - 1))
# demo: can_jump([3, 1, 0, 2, 0, 0, 4])
# test: can_jump([2, 3, 1, 1, 4]) is True
# test: can_jump([3, 2, 1, 0, 4]) is False
# test: can_jump([0]) is True
# test: can_jump([2, 0, 0]) is True

"""
45. Jump Game II
level: medium
pattern: Greedy
slug: jump-game-ii
tags: array, dynamic-programming, breadth-first-search
lessons: breadth-first-search
name: Jump in waves
task: Each number says how far you may jump at most. The last place can always be reached. What is the smallest number of jumps?
idea: All places you can reach with one jump form a range, those with two jumps the next range, and so on. Walk along; when you reach the end of a range, one more jump is needed.
eli5: Waves roll up a beach. The first wave covers everything one jump away, the second everything two jumps away. Count the waves until the last stone is wet.
time: O(n)
space: O(1)
brute: For every place, try all jumps and keep the smallest count. | O(n²) | O(n)
spot: Fewest steps, and each step reaches a whole range | It is a breadth-first search without a queue
trap: Do not count a jump when you already stand on the last place | Always jumping as far as possible is not the same and can be worse
hint: Which places can you reach with exactly one jump? | When do you know that another jump is needed?
"""
def jump(nums):
    jumps = end = far = 0
    for i in range(len(nums) - 1):  #_ len(nums) - 1
        far = max(far, i + nums[i])  #: Place {i} can jump to {i + nums[i]}. One jump more would bring us to {far} at most.
        if i == end:  #_ i == end
            jumps += 1
            end = far  #_ far #: Place {i} is the last one in this range. Jump number {jumps} covers everything up to {end}.
    return jumps

# view: row(nums, i=i, seen=range(i, end + 1), done=range(i)), show(jumps=jumps, end=end, far=far)
# demo: jump([2, 3, 1, 1, 2, 4, 1])
# test: jump([2, 3, 1, 1, 4]) == 2
# test: jump([2, 3, 0, 1, 4]) == 2
# test: jump([0]) == 0
# test: jump([1, 1, 1, 1]) == 3

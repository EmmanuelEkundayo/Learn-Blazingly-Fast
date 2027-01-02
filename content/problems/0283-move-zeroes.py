"""
283. Move Zeroes
level: easy
pattern: Two Pointers
tags: array
lessons: two-pointers, fast-slow-pointers
task: Move all zeros of a list to its end, in place, while the other numbers keep their order.
idea: One pointer reads every number, the other marks where the next non-zero number belongs. Swapping a non-zero number into that place pushes the zeros back by themselves.
eli5: Walk along a shelf with empty boxes on it. Every time you meet a full box, slide it forward to the first free spot.
time: O(n)
space: O(1)
brute: Copy the non-zero numbers to a new list and fill up with zeros. | O(n) | O(n)
spot: You must filter or compact a list in place | The kept items have to stay in order
trap: Move the write position only after a swap | Removing items from a list while looping over it skips elements
hint: Which position should the next non-zero number go to? | What is standing there just before you put it in?
"""
def move_zeroes(nums):
    write = 0  #: write marks the place for the next non-zero number.
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]  #_ nums[read], nums[write] #: {nums[write]} is not zero, so it goes to index {write}.
            write += 1  #_ write += 1
        else:
            pass  #: A zero. Leave it and read on; it will be pushed back later.
    return nums

# view: row(nums, read=read, write=write, done=range(write))
# demo: move_zeroes([0, 4, 0, 7, 9])
# test: move_zeroes([0, 1, 0, 3, 12]) == [1, 3, 12, 0, 0]
# test: move_zeroes([0]) == [0]
# test: move_zeroes([1, 2]) == [1, 2]

"""
80. Remove Duplicates from Sorted Array II
level: medium
pattern: Two Pointers
tags: array, in-place
lessons: two-pointers
name: Read and write pointers
task: In a sorted list, every number may stay at most twice. Remove the rest in place and return how many numbers are left.
idea: The list is sorted, so a third copy equals the number two places before the write position. If they differ, the number may stay.
eli5: At most two of the same sticker per page. Before you stick one in, look at the sticker two places back: is it the same, you already have two.
time: O(n)
space: O(1)
brute: Count every number, then write the list again. | O(n) | O(n)
spot: The list is sorted and may hold each value k times | Change a list in place
trap: Compare with the written part, not with the original list | The first two numbers may always stay
hint: What do you know about the number two places before a third copy? | The same check works for any limit k.
"""
def remove_duplicates(nums):
    write = 0
    for read, x in enumerate(nums):
        if write < 2 or x != nums[write - 2]:  #_ nums[write - 2]
            nums[write] = x  #: {f"The first two numbers may always stay: {x}." if write < 2 else f"Two places back is {nums[write - 2]}, not {x}. So {x} may stay."}
            write += 1  #_ write += 1
        else:
            pass  #: Two places back is {x} as well. A third copy must not stay.
    return write

# view: row(nums, read=read, write=write, done=range(write or 0))
# demo: remove_duplicates([1, 1, 1, 2, 2, 3, 3, 3, 4])
# test: a = [1, 1, 1, 2, 2, 3]; k = remove_duplicates(a); a[:k] == [1, 1, 2, 2, 3]
# test: a = [0, 0, 1, 1, 1, 1, 2, 3, 3]; k = remove_duplicates(a); a[:k] == [0, 0, 1, 1, 2, 3, 3]
# test: remove_duplicates([5]) == 1
# test: remove_duplicates([5, 5, 5, 5]) == 2

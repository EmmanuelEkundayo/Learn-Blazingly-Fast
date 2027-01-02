"""
27. Remove Element
level: easy
pattern: Two Pointers
tags: array, in-place
lessons: two-pointers, dutch-national-flag
name: Read and write pointers
task: Remove every copy of a value from a list without using a second list. Return how many numbers are left; they must stand at the front.
idea: Let one pointer read every number and another one mark where the next number to keep belongs. What you don't copy is gone.
eli5: Walk along a shelf and push every book you keep to the left. Books you don't want are simply never pushed.
time: O(n)
space: O(1)
brute: Delete each match and shift the rest of the list one place. | O(n²) | O(1)
spot: Change a list in place | Keep some items and drop the others
trap: Only move the write pointer after writing | What stands behind the last written place does not matter
hint: Where does the first number you want to keep belong? | Use a second position that only moves when you keep something.
"""
def remove_element(nums, val):
    write = 0
    for read, x in enumerate(nums):
        if x != val:  #_ x != val
            nums[write] = x  #_ nums[write] #: Keep {x}: copy it to position {write}.
            write += 1  #_ write += 1
        else:
            pass  #: {x} has to go. Don't copy it, and leave write at {write}.
    return write

# view: row(nums, read=read, write=write, done=range(write or 0)), show(val=val)
# demo: remove_element([3, 2, 5, 3, 4, 3, 1], 3)
# test: a = [3, 2, 2, 3]; k = remove_element(a, 3); (k, sorted(a[:k])) == (2, [2, 2])
# test: a = [0, 1, 2, 2, 3, 0, 4, 2]; k = remove_element(a, 2); (k, sorted(a[:k])) == (5, [0, 0, 1, 3, 4])
# test: remove_element([], 1) == 0
# test: remove_element([7, 7], 7) == 0

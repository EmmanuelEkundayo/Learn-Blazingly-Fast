"""
26. Remove Duplicates from Sorted Array
level: easy
pattern: Two Pointers
tags: array
lessons: two-pointers
task: A sorted list contains repeats. Rewrite its beginning in place so that every value appears once, in order, and return how many there are.
idea: In a sorted list equal numbers are neighbours, so a number is new exactly when it differs from the last one kept. Write the new ones right behind each other.
eli5: Copy a guest list that is already in alphabetical order: if the name is the same as the one you just wrote, skip it.
time: O(n)
space: O(1)
brute: Put everything in a set, sort it and copy it back. | O(n log n) | O(n)
spot: The input is sorted and must be cleaned up in place | You need the count of different values
trap: Compare with the last value you kept, not with the neighbour in the changing list | What lies behind the returned length does not matter
hint: Where are all the copies of a number in a sorted list? | Which value must a number differ from to be new?
"""
def remove_duplicates(nums):
    write = 1  #: The first number is always kept, so the next free place is index 1.
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:  #_ nums[write - 1]
            nums[write] = nums[read]  #_ nums[read] #: {nums[read]} differs from the last kept value {nums[write - 1]}. Write it at index {write}.
            write += 1
        else:
            pass  #: {nums[read]} equals the last kept value. Skip it.
    return write

# view: row(nums, read=read, write=write, done=range(write))
# demo: remove_duplicates([1, 1, 2, 3, 3, 3, 5])
# test: a = [1, 1, 2]; remove_duplicates(a) == 2 and a[:2] == [1, 2]
# test: a = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]; remove_duplicates(a) == 5 and a[:5] == [0, 1, 2, 3, 4]
# test: remove_duplicates([7]) == 1

"""
215. Kth Largest Element in an Array
level: medium
pattern: Heaps
tags: heap, quickselect, divide-and-conquer
lessons: quicksort, heap-operations
name: Quickselect
task: Find the k-th largest number of an unsorted list without sorting all of it.
idea: Split around a pivot as in quicksort: larger numbers on one side, smaller on the other. Counting the larger ones tells you which side holds the answer, and the other side can be forgotten.
eli5: To find the third tallest child, pick one child and let all taller ones step forward. If two step forward, the picked child is the third. Otherwise repeat with just one group.
time: O(n) on average, O(n²) at worst
space: O(n)
brute: Sort the list and read off position k. | O(n log n) | O(1)
spot: You need one rank, not the whole order | After splitting, only one part is interesting
trap: Choose the pivot at random in real code, or sorted input is the worst case | Numbers equal to the pivot need their own group, or the loop may never end
hint: After splitting around a pivot, what do the sizes of the groups tell you? | If 5 numbers are larger than the pivot and you need the 3rd largest, where is it?
"""
def find_kth_largest(nums, k):
    while True:
        pivot = nums[len(nums) // 2]
        larger = [x for x in nums if x > pivot]  #_ x > pivot
        equal = [x for x in nums if x == pivot]
        smaller = [x for x in nums if x < pivot]  #: Split around {pivot}: {len(larger)} larger, {len(equal)} equal, {len(smaller)} smaller. We need number {k}.
        if k <= len(larger):
            nums = larger  #_ larger #: Number {k} is among the larger ones. Forget the rest.
        elif k <= len(larger) + len(equal):  #_ len(larger) + len(equal)
            return pivot  #: The pivot {pivot} itself is at that rank. Done.
        else:
            k -= len(larger) + len(equal)
            nums = smaller  #: It is among the smaller ones, where it is number {k}.

# view: row(nums, hot=len(nums) // 2), row(larger), row(equal, done=range(len(equal or []))), row(smaller), show(k=k, pivot=pivot)
# demo: find_kth_largest([3, 2, 7, 5, 1, 9, 6, 4], 2)
# test: find_kth_largest([3, 2, 1, 5, 6, 4], 2) == 5
# test: find_kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4) == 4
# test: find_kth_largest([1], 1) == 1

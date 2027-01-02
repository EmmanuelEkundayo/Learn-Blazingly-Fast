"""
303. Range Sum Query - Immutable
level: easy
pattern: Arrays & Hashing
slug: range-sum-query-immutable
tags: array, prefix-sum, design
lessons: prefix-sum, fenwick-tree
name: Prefix sums
task: You get a list that never changes and then many questions of the form "what is the sum from index a to index b?". Answer each question in constant time.
idea: Save the running total in front of every position once. The sum of any range is then the total at its end minus the total before its start.
eli5: The kilometre stones along a road already tell you every distance. To know how far it is between two towns, subtract the two numbers.
time: O(n) to build, O(1) per question
space: O(n)
brute: Add up the range again for every question. | O(n) per question | O(1)
spot: There are many range questions and the data does not change | Each answer can be written as a difference of two totals
trap: Make the list of totals one longer than the input, starting with 0, and the first index needs no special case | If values change between questions you need a Fenwick tree instead
hint: What could you compute once that helps with every question? | Which two running totals give you the sum from a to b?
"""
class NumArray:
    def __init__(self, nums):
        self.nums = nums
        self.before = [0]  #: before[i] will be the sum of the first i numbers. The sum of none is 0.
        for i, x in enumerate(nums):
            self.before.append(self.before[-1] + x)  #_ self.before[-1] + x #: The first {i + 1} number{"s" if i else ""} add up to {self.before[-1]}.

    def sum_range(self, a, b):
        return self.before[b + 1] - self.before[a]  #_ self.before[a] #: Sum from {a} to {b}: {self.before[b + 1]} up to the end of the range, minus {self.before[a]} before it.

# view: row(self.nums, i=i, seen=range(a, b + 1) if b else None), row(self.before, hot=[b + 1, a] if b else len(self.before) - 1)
# demo: q = NumArray([4, 1, 3, 5, 2])
# demo: q.sum_range(1, 3)
# demo: q.sum_range(0, 4)
# test: q = NumArray([-2, 0, 3, -5, 2, -1]); q.sum_range(0, 2) == 1
# test: q = NumArray([-2, 0, 3, -5, 2, -1]); q.sum_range(2, 5) == -1
# test: q = NumArray([-2, 0, 3, -5, 2, -1]); q.sum_range(0, 5) == -3

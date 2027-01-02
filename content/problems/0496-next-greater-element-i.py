"""
496. Next Greater Element I
level: easy
pattern: Stack
tags: array, hash-table, monotonic-stack
lessons: next-greater-element, monotonic-stack
name: Monotonic stack
task: The first list is a selection from the second, and no value repeats. For each selected value, find the first larger value to its right in the second list, or -1.
idea: Answer the question for the whole second list in one pass with a stack of waiting numbers, and store the answers in a dictionary. The selection is then just a lookup.
eli5: First write a phone book for everybody, then look up the three people you were asked about.
time: O(n + m)
space: O(n)
brute: Find each value and scan to its right. | O(n · m) | O(1)
spot: Next larger element, asked for only some of the items | Values are unique, so they can be dictionary keys
trap: Values left on the stack have no answer: use a default of -1 | Work on the second list, not on the selection
hint: Can you answer it for every number of the second list at once? | How do you turn those answers into the requested order?
"""
def next_greater(selected, nums):
    larger, stack = {}, []
    for i, x in enumerate(nums):
        while stack and stack[-1] < x:  #_ stack[-1] < x
            larger[stack.pop()] = x  #_ x #: {x} is the first larger number for {list(larger)[-1]}. Write it down.
        stack.append(x)  #: {x} waits for something larger.
    return [larger.get(x, -1) for x in selected]  #_ larger.get(x, -1) #: Look up the selected values. Whoever is still waiting gets -1.

# view: row(nums, i=i), row(stack, label='waiting'), bag(larger), row(selected)
# demo: next_greater([4, 1, 2], [2, 1, 3, 4])
# test: next_greater([4, 1, 2], [1, 3, 4, 2]) == [-1, 3, -1]
# test: next_greater([2, 4], [1, 2, 3, 4]) == [3, -1]
# test: next_greater([5], [5]) == [-1]

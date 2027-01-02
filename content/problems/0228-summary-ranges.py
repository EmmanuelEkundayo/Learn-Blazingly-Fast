"""
228. Summary Ranges
level: easy
pattern: Intervals
tags: array, two-pointers
lessons: two-pointers
name: Cut at the gaps
task: A sorted list holds different whole numbers. Describe it with as few ranges as possible, such as "1->4" for 1, 2, 3, 4, or "7" for a single number.
idea: A range goes on as long as the next number is exactly one larger. At every gap, close the current range and start a new one.
eli5: House numbers on your round: 1, 2, 3, 4, then 7. You say "one to four, and seven".
time: O(n)
space: O(1) besides the answer
brute: For every number, search the list for the next one. | O(n²) | O(1)
spot: Sorted numbers with gaps | Describe runs by their first and last item
trap: Close the last range at the end of the list too | A range of one number is written without an arrow
hint: How do you see that a range ends at this position? | After closing a range, where does the next one start?
"""
def summary_ranges(nums):
    out, start = [], 0
    for end in range(len(nums)):
        if end + 1 == len(nums) or nums[end + 1] != nums[end] + 1:  #_ nums[end] + 1
            a, b = nums[start], nums[end]
            out.append(str(a) if a == b else f"{a}->{b}")  #: {"The list ends" if end + 1 == len(nums) else f"After {b} there is a gap"}. Close the range as "{out[-1]}".
            start = end + 1  #_ end + 1
        else:
            pass  #: {nums[end]} is followed by {nums[end + 1]}. The range goes on.
    return out

# view: row(nums, start=start, end=end, seen=range(start, end + 1) if end is not None else None), row(out)
# demo: summary_ranges([1, 2, 3, 4, 7, 9, 10])
# test: summary_ranges([0, 1, 2, 4, 5, 7]) == ["0->2", "4->5", "7"]
# test: summary_ranges([0, 2, 3, 4, 6, 8, 9]) == ["0", "2->4", "6", "8->9"]
# test: summary_ranges([]) == []
# test: summary_ranges([-1]) == ["-1"]

"""
209. Minimum Size Subarray Sum
level: medium
pattern: Sliding Window
tags: array, prefix-sum
lessons: sliding-window, prefix-sum
task: All numbers in a list are positive. Find the length of the shortest stretch whose sum is at least a target, or 0 if even the whole list is not enough.
idea: Because every number is positive, growing raises the sum and shrinking lowers it. Grow until the target is reached, then shrink as far as it stays reached.
eli5: You need at least 7 kilos of apples from a row of bags. Pick up bags on the right until you have enough, then put down bags on the left as long as you still have enough.
time: O(n)
space: O(1)
brute: Start at every position and add until the target is reached. | O(n²) | O(1)
spot: Shortest stretch with at least some total | All values are positive
trap: With negative numbers this fails, because shrinking could raise the sum | Record the length before you shrink
hint: Once the sum is large enough, does it help to grow further? | How often can the left edge move in total?
"""
def min_subarray_len(target, nums):
    left = total = 0
    best = 0
    for right, x in enumerate(nums):
        total += x  #: Pick up {x}. The window now holds {total}{", which is enough." if total >= target else f", still below {target}."}
        while total >= target:  #_ total >= target
            size = right - left + 1
            best = min(best or size, size)  #: {size} number{"s" if size > 1 else ""} reach {total}. The shortest so far is {best}.
            total -= nums[left]  #_ nums[left]
            left += 1  #: Put down {nums[left - 1]} to see whether fewer are enough. {total} left.
    return best

# view: row(nums, left=left, right=right, seen=range(left, right + 1)), show(target=target, total=total, best=best)
# demo: min_subarray_len(7, [2, 3, 1, 2, 4, 3])
# test: min_subarray_len(7, [2, 3, 1, 2, 4, 3]) == 2
# test: min_subarray_len(4, [1, 4, 4]) == 1
# test: min_subarray_len(11, [1, 1, 1, 1]) == 0

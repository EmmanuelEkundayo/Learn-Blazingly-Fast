"""
15. 3Sum
level: medium
pattern: Two Pointers
slug: 3sum
tags: array, sorting
lessons: two-pointers
task: Find all sets of three numbers in a list that add up to zero. Each set may appear only once in the answer, however often its numbers occur.
idea: Sort the list and fix the smallest number of the three. What remains is "find a pair with a given sum in a sorted list", which two pointers solve in one sweep.
eli5: Three friends must spend exactly nothing together. Fix one friend's debt and let two others walk toward each other until their money covers it.
time: O(n²)
space: O(1) besides sorting and the answer
brute: Try every set of three numbers and drop repeats with a set. | O(n³) | O(n)
spot: You need three or more values with a given sum | The answer is values, not positions, so you may sort
trap: Skip equal numbers both for the fixed number and for the left pointer, or sets repeat | Stop as soon as the fixed number is positive: nothing after it can bring the sum back to zero
hint: If you fix one number, which problem is left? | How does sorting make it easy to skip repeats?
"""
def three_sum(nums):
    nums.sort()  #: Sort first: {nums}. Equal numbers are now neighbours.
    found = []
    for i, x in enumerate(nums):
        if x > 0:
            break  #: {x} is positive and everything after it is too. No sum can be zero any more.
        if i > 0 and x == nums[i - 1]:
            continue  #: Another {x}. It would only repeat the same sets, so skip it.
        left, right = i + 1, len(nums) - 1  #_ i + 1
        while left < right:
            total = x + nums[left] + nums[right]  #: {x} + {nums[left]} + {nums[right]} = {total}. {"That is zero: keep it." if total == 0 else "Too small, so left moves up." if total < 0 else "Too large, so right moves down."}
            if total < 0:
                left += 1
            elif total > 0:
                right -= 1  #_ right -= 1
            else:
                found.append([x, nums[left], nums[right]])
                left += 1
                while left < right and nums[left] == nums[left - 1]:  #_ nums[left - 1]
                    left += 1
    return found

# view: row(nums, i=i, left=left, right=right), row(found, label='found')
# demo: three_sum([-1, 0, 1, 2, -1, -4])
# test: three_sum([-1, 0, 1, 2, -1, -4]) == [[-1, -1, 2], [-1, 0, 1]]
# test: three_sum([0, 1, 1]) == []
# test: three_sum([0, 0, 0, 0]) == [[0, 0, 0]]
# test: three_sum([-2, 0, 0, 2, 2]) == [[-2, 0, 2]]

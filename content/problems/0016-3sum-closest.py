"""
16. 3Sum Closest
level: medium
pattern: Two Pointers
slug: 3sum-closest
tags: array, sorting
lessons: two-pointers
task: Pick three numbers from a list so that their sum is as close as possible to a target, and return that sum. There is exactly one best sum.
idea: Same sweep as 3Sum: sort, fix one number, and let two pointers close in. Every sum on the way is a candidate, and comparing it with the target also says which pointer to move.
eli5: You want to pay as close to ten euros as you can with three coins. Hold one, and keep trading the other two up or down, remembering the closest total so far.
time: O(n²)
space: O(1) besides sorting
brute: Try every set of three numbers. | O(n³) | O(1)
spot: You look for the nearest sum rather than an exact one | The list may be sorted freely
trap: Start with a real sum, not with 0, which might not be reachable | Return early on an exact hit; nothing can be closer
hint: How would you solve it for two numbers in a sorted list? | When a sum is below the target, which move can bring it closer?
"""
def three_sum_closest(nums, target):
    nums.sort()  #: Sorted: {nums}.
    best = sum(nums[:3])  #: Begin with the first three numbers, {best}, as the best sum so far.
    for i in range(len(nums) - 2):
        left, right = i + 1, len(nums) - 1
        while left < right:
            total = nums[i] + nums[left] + nums[right]
            if abs(total - target) < abs(best - target):  #_ abs(best - target)
                best = total  #: {total} is only {abs(total - target)} away from {target}. New best.
            if total == target:
                return total
            if total < target:  #_ total < target
                left += 1  #: {total} is below {target}, so left moves up to a larger number.
            else:
                right -= 1  #: {total} is above {target}, so right moves down to a smaller number.
    return best

# view: row(nums, i=i, left=left, right=right), show(target=target, total=total, best=best)
# demo: three_sum_closest([-1, 2, 1, -4, 6], 3)
# test: three_sum_closest([-1, 2, 1, -4], 1) == 2
# test: three_sum_closest([0, 0, 0], 1) == 0
# test: three_sum_closest([1, 1, 1, 0], -100) == 2

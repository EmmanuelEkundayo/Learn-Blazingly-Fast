"""
1679. Max Number of K-Sum Pairs
level: medium
pattern: Two Pointers
tags: array, hash-table, sorting
lessons: two-pointers
name: Sort, then close in from both ends
task: In each move, take two numbers that add up to k out of a list. How many moves can you make at most?
idea: Sort the list and look at the smallest and the largest number. Is their sum too small, the small one fits nobody. Is it too large, the large one fits nobody.
eli5: Sort people by height and pair the shortest with the tallest. If together they are too short, the shortest has no partner at all.
time: O(n log n)
space: O(1)
brute: For every number, search for a partner that is still free. | O(n²) | O(n)
spot: Pairs with a given sum | The order of the list doesn't matter
trap: Each number can be used only once | After a pair, move both pointers
hint: What changes if the list is sorted? | The sum of both ends is too small. Which of the two can you rule out?
"""
def max_operations(nums, k):
    nums.sort()  #_ nums.sort()
    a, b, pairs = 0, len(nums) - 1, 0
    while a < b:
        total = nums[a] + nums[b]  #: {nums[a]} + {nums[b]} = {total}. {"That makes a pair" if total == k else f"Too small, so {nums[a]} has no partner" if total < k else f"Too large, so {nums[b]} has no partner"}.
        if total == k:
            pairs += 1
            a, b = a + 1, b - 1  #_ a + 1, b - 1
        elif total < k:  #_ total < k
            a += 1
        else:
            b -= 1
    return pairs

# view: row(nums, a=a, b=b), show(k=k, pairs=pairs)
# demo: max_operations([3, 1, 7, 4, 3, 2, 6, 5], 8)
# test: max_operations([1, 2, 3, 4], 5) == 2
# test: max_operations([3, 1, 3, 4, 3], 6) == 1
# test: max_operations([2, 2, 2], 4) == 1
# test: max_operations([1], 2) == 0

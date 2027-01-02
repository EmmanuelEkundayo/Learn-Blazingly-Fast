"""
189. Rotate Array
level: medium
pattern: Two Pointers
tags: array, in-place
lessons: two-pointers
name: Three reversals
task: Move every number of a list k places to the right. Numbers that fall off the end come back at the front. Use no second list.
idea: Reverse the whole list and the last k numbers are at the front, but backwards. Reverse the first k and the rest once more, and both parts read forwards again.
eli5: Flip a whole stack of cards, then flip the top part and the bottom part on their own. The bottom cards are now on top, in the right order.
time: O(n)
space: O(1)
brute: Move everything one place, k times. | O(n · k) | O(1)
spot: Swap two parts of a list in place | A list treated as a circle
trap: k can be larger than the list, so take the remainder first | Reverse the second part from k, not from k + 1
hint: What does the list look like after you reverse all of it? | Which two parts are still backwards then?
"""
def rotate(nums, k):
    k %= len(nums)  #_ len(nums) #: The last {k} numbers, {nums[-k:] if k else []}, have to come to the front.
    def flip(a, b):
        while a < b:
            nums[a], nums[b] = nums[b], nums[a]  #_ nums[b], nums[a] #: Swap positions {a} and {b}.
            a, b = a + 1, b - 1
    flip(0, len(nums) - 1)  #: The whole list is reversed. The right numbers are in front, but backwards.
    flip(0, k - 1)  #_ 0, k - 1 #: The first {k} numbers are reversed again and now in order.
    flip(k, len(nums) - 1)  #_ k, len(nums) - 1 #: The rest is reversed too. Done.
    return nums

# view: row(nums, a=a, b=b), show(k=k)
# demo: rotate([1, 2, 3, 4, 5, 6, 7], 3)
# test: rotate([1, 2, 3, 4, 5, 6, 7], 3) == [5, 6, 7, 1, 2, 3, 4]
# test: rotate([-1, -100, 3, 99], 2) == [3, 99, -1, -100]
# test: rotate([1, 2], 5) == [2, 1]
# test: rotate([1], 0) == [1]

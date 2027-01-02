"""
75. Sort Colors
level: medium
pattern: Two Pointers
tags: array, sorting
lessons: dutch-national-flag, quicksort
name: Dutch national flag
task: A list holds only the values 0, 1 and 2. Sort it in place in one pass, without a library sort.
idea: Keep three zones: zeros at the front, twos at the back, unknown values in between. Look at one unknown value at a time and swap it into the zone it belongs to.
eli5: Sort a row of red, white and blue balls by throwing reds to the left end and blues to the right end. The whites end up in the middle without any work.
time: O(n)
space: O(1)
brute: Count the three values, then write the list again. | O(n), two passes | O(1)
spot: There are only three kinds of value, or you must split around a pivot | The sort must happen in place
trap: After swapping with the back, look at the same position again: you have not seen what came in | After swapping with the front you may move on, because only a 1 can come back
hint: Which two borders do you need to know to keep three zones? | After a swap with the right border, what do you know about the value you received?
"""
def sort_colors(nums):
    low, i, high = 0, 0, len(nums) - 1  #: Zeros will grow from low, twos from high. i looks at the unknown values.
    while i <= high:
        if nums[i] == 0:
            nums[low], nums[i] = nums[i], nums[low]  #: nums[i] is 0, so swap it to the front zone.
            low += 1
            i += 1
        elif nums[i] == 2:
            nums[i], nums[high] = nums[high], nums[i]  #: nums[i] is 2, so swap it to the back zone. Something unseen came back, so i stays.
            high -= 1  #_ high -= 1
        else:
            i += 1  #_ i += 1 #: It was a 1, which already belongs in the middle. Move on.
    return nums  #: i has passed high: nothing is unknown any more, and the list is sorted.

# view: row(nums, low=low, i=i, high=high, done=[j for j in range(len(nums)) if j < low or j > high])
# demo: sort_colors([2, 0, 1, 2, 1, 0])
# test: sort_colors([2, 0, 2, 1, 1, 0]) == [0, 0, 1, 1, 2, 2]
# test: sort_colors([2, 0, 1]) == [0, 1, 2]
# test: sort_colors([0]) == [0]
# test: sort_colors([1, 2, 0, 0, 2, 2, 1]) == [0, 0, 1, 1, 2, 2, 2]

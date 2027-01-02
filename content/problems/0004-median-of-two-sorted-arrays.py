"""
4. Median of Two Sorted Arrays
level: hard
pattern: Binary Search
tags: array, divide-and-conquer
lessons: binary-search
name: Binary search for the cut
task: Two sorted lists are given. Return the median of all their numbers together, in logarithmic time.
idea: Cut both lists so that the left parts hold half of all numbers. The cut is right when nothing on the left is larger than anything on the right, and the median sits at the cut. Only the cut in the shorter list has to be searched.
eli5: Two lines of people sorted by height must be split into a short half and a tall half. Choose a cut in one line; the other cut follows. If a person on the short side is too tall, move the cut.
time: O(log(min(m, n)))
space: O(1)
brute: Merge the lists and take the middle. | O(m + n) | O(m + n)
spot: You need the k-th element of two sorted inputs | Faster than merging is required
trap: Search in the shorter list, or the second cut can fall outside | Use minus and plus infinity where a cut leaves one side empty
hint: How many numbers must lie left of the cut in total? | If a's number left of the cut is larger than b's number right of it, which way do you move?
"""
def median_sorted(a, b):
    if len(a) > len(b):
        a, b = b, a
    half = (len(a) + len(b) + 1) // 2  #: Together there are {len(a) + len(b)} numbers, so {half} of them belong on the left side.
    low, high = 0, len(a)
    while True:
        i = (low + high) // 2
        j = half - i  #_ half - i
        a_left, a_right = a[i - 1] if i else float("-inf"), a[i] if i < len(a) else float("inf")
        b_left, b_right = b[j - 1] if j else float("-inf"), b[j] if j < len(b) else float("inf")  #: Take {i} from the first list, and so {j} from the second. Blue is the left side.
        if a_left > b_right:
            high = i - 1  #: {a_left} on the left is larger than {b_right} on the right. Take fewer from the first list.
        elif b_left > a_right:  #_ b_left > a_right
            low = i + 1  #: {b_left} on the left is larger than {a_right} on the right. Take more from the first list.
        elif (len(a) + len(b)) % 2:
            return max(a_left, b_left)  #: The cut is right. With an odd count the median is the largest on the left.
        else:
            return (max(a_left, b_left) + min(a_right, b_right)) / 2  #_ min(a_right, b_right) #: The cut is right. The median lies between {max(a_left, b_left)} and {min(a_right, b_right)}.

# view: row(a, seen=range(i or 0)), row(b, seen=range(j or 0)), show(half=half)
# demo: median_sorted([2, 9, 11, 12], [1, 3, 4, 5, 8, 10])
# test: median_sorted([1, 3], [2]) == 2
# test: median_sorted([1, 2], [3, 4]) == 2.5
# test: median_sorted([], [1]) == 1
# test: median_sorted([5, 6, 7], [1, 2, 3, 4]) == 4

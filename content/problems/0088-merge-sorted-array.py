"""
88. Merge Sorted Array
level: easy
pattern: Two Pointers
tags: array
lessons: two-pointers, k-way-merge
task: Two sorted lists must be merged into the first one, which has enough empty places at its end. Do it without a second copy.
idea: Fill from the back. The largest number of both lists belongs in the last place, and that place is empty, so nothing that is still needed gets overwritten.
eli5: Two lines of people sorted by height share one bench with free seats on the right. Seat the tallest first, from the right, and nobody has to get up twice.
time: O(m + n)
space: O(1)
brute: Copy the second list into the free places and sort. | O((m + n) log(m + n)) | O(1)
spot: Two sorted inputs become one | The free space is at the end
trap: Going from the front overwrites numbers you still need | If the first list runs out, the rest of the second must still be copied; the other way round nothing is left to do
hint: Which number do you know for certain belongs in the very last place? | When can you stop: when the first list is used up, or the second?
"""
def merge(a, m, b, n):
    i, j = m - 1, n - 1
    for k in range(m + n - 1, -1, -1):
        if j < 0:
            break  #: The second list is used up. What is left of the first is already in place.
        if i >= 0 and a[i] > b[j]:  #_ a[i] > b[j]
            a[k] = a[i]  #: {a[i]} beats {b[j]}, so it goes to index {k}.
            i -= 1
        else:
            a[k] = b[j]  #_ b[j] #: {b[j]} is the larger one left{"" if i >= 0 else " (the first list is used up)"}, so it goes to index {k}.
            j -= 1
    return a

# view: row(a, i=i, k=k, done=range(k + 1, len(a))), row(b, j=j, dim=range(j + 1, len(b)))
# demo: merge([1, 4, 7, 0, 0, 0], 3, [2, 5, 9], 3)
# test: merge([1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3) == [1, 2, 2, 3, 5, 6]
# test: merge([1], 1, [], 0) == [1]
# test: merge([0], 0, [1], 1) == [1]
# test: merge([4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3) == [1, 2, 3, 4, 5, 6]

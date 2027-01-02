"""
1899. Merge Triplets to Form Target Triplet
level: medium
pattern: Greedy
tags: array
lessons: kadanes-algorithm
task: You have a list of triplets. Merging two of them keeps the larger number at each of the three places. Can you produce a given target triplet?
idea: A triplet with any number above the target can never be used, because numbers only grow. All others are harmless, so merge them all and see whether each place reaches its goal.
eli5: Mix paints without going over any limit. A tin that is too strong in one colour is useless; pour in everything else and compare.
time: O(n)
space: O(1)
brute: Try every selection of triplets. | O(2ⁿ) | O(n)
spot: Values can only grow | Some items are harmful and all others can be used freely
trap: A triplet with two perfect numbers is useless if the third is too large | The three hits may come from three different triplets
hint: Which triplets must you never touch? | Can a harmless triplet do any damage?
"""
def merge_triplets(triplets, target):
    have = [0, 0, 0]
    for i, t in enumerate(triplets):
        if any(a > b for a, b in zip(t, target)):  #_ a > b
            bad = i  #: {t} goes over the target {target} somewhere. Merging it could never be undone, so skip it.
        else:
            good = i
            have = [max(a, b) for a, b in zip(have, t)]  #_ max(a, b) #: {t} is harmless. Merge it: we now have {have}.
    return have == target  #_ have == target #: {"All three places reach the target." if have == target else "Not every place reaches the target."}

# view: row(triplets, i=i, bad=trail(bad, name='bad'), done=trail(good, name='good')), row(have, done=[k for k in range(3) if have[k] == target[k]]), row(target)
# demo: merge_triplets([[2, 5, 3], [1, 8, 4], [1, 7, 5], [2, 3, 1]], [2, 7, 5])
# test: merge_triplets([[2, 5, 3], [1, 8, 4], [1, 7, 5]], [2, 7, 5]) is True
# test: merge_triplets([[3, 4, 5], [4, 5, 6]], [3, 2, 5]) is False
# test: merge_triplets([[2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]], [5, 5, 5]) is True

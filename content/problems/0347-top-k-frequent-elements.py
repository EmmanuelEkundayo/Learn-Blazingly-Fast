"""
347. Top K Frequent Elements
level: medium
pattern: Arrays & Hashing
tags: array, hash-table, bucket-sort, heap
lessons: bucket-sort, heap-operations
task: Return the k values that occur most often in a list. The answer is guaranteed to be unique and may come in any order.
idea: A value can occur at most n times, so counts make perfect bucket numbers. Put each value in the bucket of its count and read the buckets from the highest down.
eli5: To find the most popular songs, put each song on a shelf numbered by how often it was played, then walk from the top shelf down until you have k songs.
time: O(n)
space: O(n)
brute: Count everything, then sort the values by count. | O(n log n) | O(n)
spot: "Top k" or "k most" and the thing you rank by is a small whole number | You want to beat O(n log n)
trap: You need n + 1 buckets, because a value can occur n times | Stop as soon as you have k values, which can be in the middle of a bucket
hint: How large can a count get in a list of n numbers? | If you had a shelf for every possible count, in which order would you read the shelves?
"""
def top_k(nums, k):
    count = {}
    for x in nums:
        count[x] = count.get(x, 0) + 1
    buckets = [[] for _ in range(len(nums) + 1)]  #: Counting gave {len(count)} different values. Make one bucket for every possible count, 0 to {len(nums)}.
    for x, c in count.items():
        buckets[c].append(x)  #_ buckets[c] #: {x} occurs {c} time{"s" if c > 1 else ""}, so it goes in bucket {c}.
    top = []
    for c in range(len(nums), 0, -1):  #_ range(len(nums), 0, -1)
        for x in buckets[c]:
            top.append(x)  #: Reading from the highest bucket down, {x} is next. We have {len(top)} of {k}.
            if len(top) == k:
                return top

# view: row(nums), bag(count, hot=x), row(buckets, hot=c, label='buckets'), row(top)
# demo: top_k([5, 3, 5, 8, 5, 3], 2)
# test: sorted(top_k([1, 1, 1, 2, 2, 3], 2)) == [1, 2]
# test: top_k([1], 1) == [1]
# test: sorted(top_k([4, 4, 4, 4], 1)) == [4]
# test: sorted(top_k([1, 2, 3, 1, 2, 1, 7, 7, 7, 7], 2)) == [1, 7]

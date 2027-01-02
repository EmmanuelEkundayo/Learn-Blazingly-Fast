"""
973. K Closest Points to Origin
level: medium
pattern: Heaps
slug: k-closest-points-to-origin
tags: heap, geometry, sorting
lessons: heap-operations, knn
name: Heap of size k
task: From a list of points on a plane, return the k points that lie closest to (0, 0), in any order.
idea: Keep the k best points so far in a heap with the worst of them on top. A new point only has to beat that one.
eli5: You may keep k photos. For each new photo, compare it with the worst one you kept and swap if it is better.
time: O(n log k)
space: O(k)
brute: Sort all points by distance. | O(n log n) | O(n)
spot: The k smallest or nearest of many items | k is much smaller than n, or the data arrives as a stream
trap: To compare distances you do not need the square root | The worst of the kept points must be on top, so store negative distances
hint: Which of the k kept points is the only one you need to compare with? | How do you get the largest distance to the top of a min-heap?
"""
from heapq import heappush, heappop

def k_closest(points, k):
    best = []
    for i, (x, y) in enumerate(points):
        far = x * x + y * y  #_ x * x + y * y
        heappush(best, (-far, i))  #: ({x}, {y}) has the squared distance {x}² + {y}² = {far}. Put it on the heap.
        if len(best) > k:
            worst, out = heappop(best)  #_ heappop(best) #: That is more than {k}. Drop the farthest one, {points[out]}, with {-worst}.
    return [points[i] for _, i in best]

# view: points([*points, [0, 0]], hot=i, done=[j for _, j in best], seen=len(points), dim=[j for j in range(i or 0) if j not in [b for _, b in best]]), row([-d for d, _ in best], label='distance²')
# demo: k_closest([[3, 3], [5, -1], [-2, 4], [1, 2], [-3, -1]], 2)
# test: sorted(k_closest([[1, 3], [-2, 2]], 1)) == [[-2, 2]]
# test: sorted(k_closest([[3, 3], [5, -1], [-2, 4]], 2)) == [[-2, 4], [3, 3]]
# test: k_closest([[0, 1]], 1) == [[0, 1]]

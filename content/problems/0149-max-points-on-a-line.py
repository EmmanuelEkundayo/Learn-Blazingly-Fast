"""
149. Max Points on a Line
level: hard
pattern: Math & Geometry
tags: geometry, hash-table
lessons: hash-table-internals
name: Count directions from every point
task: You get points on a plane. What is the largest number of them that lie on one straight line?
idea: Stand on one point and note the direction to each of the others. Points in the same direction lie on the same line. Do this from every point.
eli5: Stand in a field of poles and look around. Poles that hide behind each other stand in one line with you.
time: O(n²)
space: O(n)
brute: For every pair of points, count all others on their line. | O(n³) | O(1)
spot: Same slope through the same point means the same line | A dictionary can count slopes
trap: Dividing gives rounding errors, so store the slope as a shortened pair | (1, -2) and (-1, 2) are the same direction
hint: If you fix one point, what do all points on one line through it have in common? | How do you write a slope without fractions, even for a vertical line?
"""
from collections import Counter
from math import gcd

def max_points(points):
    best = 1
    for i, (x, y) in enumerate(points):
        ways = Counter()
        for a, b in points[i + 1:]:
            dx, dy = a - x, b - y
            g = gcd(dx, dy)  #_ gcd(dx, dy)
            if dx < 0 or dx == 0 and dy < 0:
                g = -g  #_ g = -g
            ways[dx // g, dy // g] += 1
        if ways:
            best = max(best, 1 + max(ways.values()))  #_ 1 + max(ways.values()) #: From ({x}, {y}), the most points in one direction are {max(ways.values())}. With the point itself that makes {1 + max(ways.values())}. Best: {best}.
    return best  #: The last point has no one left to look at. The answer is {best}.

# draw: def line(points, i, ways):
# draw:     if not ways:
# draw:         return []
# draw:     dx, dy = ways.most_common(1)[0][0]
# draw:     return [j for j in range(i + 1, len(points)) if (points[j][0] - points[i][0]) * dy == (points[j][1] - points[i][1]) * dx]
# view: points(points, hot=i, seen=line(points, i, ways), lines=[(i, j) for j in line(points, i, ways)]), show(best=best)
# demo: max_points([[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]])
# test: max_points([[1, 1], [2, 2], [3, 3]]) == 3
# test: max_points([[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]]) == 4
# test: max_points([[0, 0]]) == 1
# test: max_points([[2, 1], [2, 5], [2, -3], [0, 0]]) == 3

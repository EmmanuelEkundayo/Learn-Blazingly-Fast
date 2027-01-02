"""
1584. Min Cost to Connect All Points
level: medium
pattern: Weighted Graphs
tags: minimum-spanning-tree, heap
lessons: prims, kruskals
name: Prim
task: Points lie on a plane. Connecting two of them costs the distance along the grid, |x1 - x2| + |y1 - y2|. Connect all points as cheaply as possible and return the total cost.
idea: Grow a single network. In every step connect the point that is cheapest to reach from anything already in the network. That choice is always part of some best solution.
eli5: Lay cables to houses: start with one, and always connect the house that needs the shortest extra cable next.
time: O(n²)
space: O(n)
brute: Try all ways to connect the points with n - 1 lines. | exponential | O(n²)
spot: Connect everything at the lowest total cost | No single way is asked for, only the whole network
trap: The distance to the network matters, not the distance to the start | Update the other distances after each new point
hint: How many lines do you need for n points? | After connecting a point, whose distance to the network can become smaller?
"""
def min_cost_connect(points):
    near = {i: (float("inf"), None) for i in range(len(points))}
    near[0] = (0, None)
    total, lines = 0, []
    while near:
        i = min(near, key=near.get)  #_ near.get
        cost, partner = near.pop(i)
        total += cost
        if partner is not None:
            lines.append((partner, i))
        x, y = points[i]  #: {f"Point {points[i]} is the cheapest to add: {cost}. Total {total}." if lines else f"Start the network at {points[i]}."}
        for j in near:
            d = abs(x - points[j][0]) + abs(y - points[j][1])  #_ abs(y - points[j][1])
            if d < near[j][0]:  #_ near[j][0]
                near[j] = (d, i)
    return total

# view: points(points, hot=i, lines=lines, done=[j for j in range(len(points)) if j not in near]), show(total=total)
# demo: min_cost_connect([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]])
# test: min_cost_connect([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]) == 20
# test: min_cost_connect([[3, 12], [-2, 5], [-4, 1]]) == 18
# test: min_cost_connect([[0, 0]]) == 0

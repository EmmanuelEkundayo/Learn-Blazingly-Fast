"""
778. Swim in Rising Water
level: hard
pattern: Weighted Graphs
tags: matrix, heap, union-find
lessons: dijkstra, priority-queue, union-find
name: Dijkstra for the highest point
task: Each cell of a grid has a height. At time t the water stands at level t, and you can swim between neighbours that are both at most t high. When is the earliest time you can get from the top left to the bottom right?
idea: A way is as bad as its highest cell. Always explore the lowest cell you can reach next; the highest one you were forced to take is the answer.
eli5: You cross a mountain range and want to climb as little as possible. At every moment, look at all passes you could take and choose the lowest.
time: O(n² log n)
space: O(n²)
brute: Raise the water step by step and search for a way each time. | O(n⁴) | O(n²)
spot: The cost of a way is its maximum, not its sum | Minimise the worst step
trap: The start cell counts too | Mark cells when you push them, so each is pushed once
hint: What decides how long you have to wait on a given way? | Which cell should be explored next if you want to keep that low?
"""
from heapq import heappush, heappop

def swim_in_water(grid):
    n = len(grid)
    heap, seen, level = [(grid[0][0], 0, 0)], {(0, 0)}, 0
    while True:
        h, r, c = heappop(heap)
        level = max(level, h)  #_ max(level, h) #: The lowest cell in reach is ({r}, {c}) with height {h}. The water must stand at {level}.
        if (r, c) == (n - 1, n - 1):
            return level
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < n and 0 <= x < n and (y, x) not in seen:
                seen.add((y, x))  #_ seen.add((y, x))
                heappush(heap, (grid[y][x], y, x))  #_ grid[y][x], y, x

# view: grid(grid, hot=(r, c), seen=[(a, b) for _, a, b in heap], done=[p for p in seen if p not in [(a, b) for _, a, b in heap]]), show(level=level)
# demo: swim_in_water([[0, 1, 2, 9], [12, 13, 3, 8], [11, 15, 4, 7], [10, 14, 5, 6]])
# test: swim_in_water([[0, 2], [1, 3]]) == 3
# test: swim_in_water([[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]) == 16
# test: swim_in_water([[3, 2], [0, 1]]) == 3

"""
286. Walls and Gates
level: medium
pattern: Graphs
premium: yes
tags: matrix, breadth-first-search
lessons: breadth-first-search
name: BFS from all gates
task: A floor plan has walls (-1), gates (0) and empty rooms (infinity). Write into every room the number of steps to its nearest gate.
idea: Searching from each room is wasteful. Start one breadth-first search from all gates at the same time: the first wave to reach a room comes from the nearest gate.
eli5: Let water flow in through all doors at once. Each room writes down the moment when its floor gets wet.
time: O(rooms)
space: O(rooms)
brute: Run a search for the nearest gate from every room. | O(rooms²) | O(rooms)
spot: Distance to the nearest of several targets | It is easier to search from the targets than to the targets
trap: Only step into rooms that are still infinite, which also prevents double visits | Rooms that cannot be reached keep infinity
hint: Which is cheaper: from every room to a gate, or from the gates outward? | Why is the first distance written into a room already the smallest?
"""
from collections import deque

INF = float("inf")

def walls_and_gates(rooms):
    queue = deque((r, c) for r, row in enumerate(rooms) for c, v in enumerate(row) if v == 0)  #_ v == 0 #: Start from all {len(queue)} gates at the same time.
    while queue:
        r, c = queue.popleft()
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < len(rooms) and 0 <= x < len(rooms[0]) and rooms[y][x] == INF:  #_ rooms[y][x] == INF
                rooms[y][x] = rooms[r][c] + 1  #_ rooms[r][c] + 1 #: ({y}, {x}) is next to a room at distance {rooms[r][c]}, so its distance is {rooms[y][x]}.
                queue.append((y, x))
    return rooms

# view: grid(rooms, hot=(y, x) if y is not None else None, seen=list(queue), dim=[(a, b) for a, line in enumerate(rooms) for b, v in enumerate(line) if v == -1], done=[(a, b) for a, line in enumerate(rooms) for b, v in enumerate(line) if 0 <= v < INF])
# demo: walls_and_gates([[INF, -1, 0, INF], [INF, INF, INF, -1], [INF, -1, INF, -1], [0, -1, INF, INF]])
# test: walls_and_gates([[INF, -1, 0, INF], [INF, INF, INF, -1], [INF, -1, INF, -1], [0, -1, INF, INF]]) == [[3, -1, 0, 1], [2, 2, 1, -1], [1, -1, 2, -1], [0, -1, 3, 4]]
# test: walls_and_gates([[-1]]) == [[-1]]
# test: walls_and_gates([[INF, -1, 0]]) == [[INF, -1, 0]]

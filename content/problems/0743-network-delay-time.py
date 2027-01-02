"""
743. Network Delay Time
level: medium
pattern: Weighted Graphs
tags: shortest-path, heap
lessons: dijkstra, bellman-ford, priority-queue
name: Dijkstra
task: Nodes 1 to n are connected by one-way links, each with a travel time. A signal starts at node k. When has it reached every node? Return -1 if it never reaches some of them.
idea: Always settle the node with the smallest arrival time that is still open. No later way can beat it, because every other way is already longer. The last arrival is the answer.
eli5: Light a fuse at one corner of a net of fuses of different length. The fire always reaches the nearest knot next, and from there it runs on.
time: O(links · log links)
space: O(n + links)
brute: Update all arrival times again and again until nothing changes. | O(n · links) | O(n)
spot: Shortest ways with weights that are not negative | Earliest arrival, cheapest route
trap: A node may be in the heap several times; ignore all but the first pop | The answer is the largest of the shortest times
hint: Which node can you be certain about first? | What does settling a node change for its neighbours?
"""
from heapq import heappush, heappop

def network_delay(times, n, k):
    links = {i: [] for i in range(1, n + 1)}
    for a, b, t in times:
        links[a].append((b, t))
    arrival, heap = {}, [(0, k)]  #_ 0, k
    while heap:
        time, node = heappop(heap)
        if node in arrival:  #_ node in arrival
            continue  #: {node} was already reached at time {arrival[node]}. This way with {time} is not better.
        arrival[node] = time  #: The next arrival is node {node} at time {time}. Nothing can get there earlier.
        for other, t in links[node]:
            if other not in arrival:
                heappush(heap, (time + t, other))  #_ time + t
    return max(arrival.values()) if len(arrival) == n else -1  #_ max(arrival.values())

# view: net(range(1, n + 1), times, directed=True, hot=node, done=arrival, caps=arrival), row([f'{v} at {t}' for t, v in sorted(heap)], label='on the way')
# demo: network_delay([[1, 2, 4], [1, 3, 1], [3, 2, 2], [2, 4, 1], [3, 4, 6]], 4, 1)
# test: network_delay([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2) == 2
# test: network_delay([[1, 2, 1]], 2, 1) == 1
# test: network_delay([[1, 2, 1]], 2, 2) == -1

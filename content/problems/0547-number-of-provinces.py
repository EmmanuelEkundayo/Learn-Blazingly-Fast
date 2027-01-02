"""
547. Number of Provinces
level: medium
pattern: Graphs
tags: depth-first-search, union-find
lessons: dfs-graph, union-find
task: A table says for every pair of cities whether they are directly connected. Connected cities, also through others, form a province. Count the provinces.
idea: Start at a city nobody visited, walk to everything you can reach, and count one. Each start is a new province.
eli5: Call someone, who calls all their friends, who call theirs. When the calls end, everybody reached is one group. Repeat with somebody who got no call.
time: O(n²), the size of the table
space: O(n)
brute: For every pair of cities, search for a connection. | O(n⁴) | O(n)
spot: Count groups of connected things | The connections come as a table
trap: The table lists every connection twice and each city with itself | Do not treat it like a grid of islands: neighbours are rows, not cells
hint: What does one row of the table tell you? | How many times do you have to start a walk?
"""
def find_circle_num(linked_to):
    n, seen, groups = len(linked_to), set(), 0
    for start in range(n):
        if start in seen:  #_ start in seen
            continue
        groups += 1  #: City {start} has not been reached yet, so it starts province number {groups}.
        stack = [start]
        seen.add(start)
        while stack:
            city = stack.pop()
            for other in range(n):
                if linked_to[city][other] and other not in seen:  #_ linked_to[city][other]
                    seen.add(other)  #: City {city} is connected to {other}. Same province.
                    stack.append(other)  #_ stack.append(other)
    return groups

# view: net(len(linked_to), [(i, j) for i, line in enumerate(linked_to) for j, v in enumerate(line) if v and i < j], hot=other if other in seen and groups else start, done=seen), show(groups=groups)
# demo: find_circle_num([[1, 1, 0, 0, 0], [1, 1, 0, 1, 0], [0, 0, 1, 0, 1], [0, 1, 0, 1, 0], [0, 0, 1, 0, 1]])
# test: find_circle_num([[1, 1, 0], [1, 1, 0], [0, 0, 1]]) == 2
# test: find_circle_num([[1, 0, 0], [0, 1, 0], [0, 0, 1]]) == 3
# test: find_circle_num([[1]]) == 1

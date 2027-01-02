"""
785. Is Graph Bipartite?
level: medium
pattern: Graphs
slug: is-graph-bipartite
tags: breadth-first-search, depth-first-search
lessons: bipartite-check, breadth-first-search
name: Two colours
task: Can the nodes of a graph be split into two groups so that every edge connects the two groups and never stays inside one?
idea: Colour any node blue. All its neighbours must then be green, theirs blue again, and so on. If a neighbour already has the same colour, it is impossible.
eli5: Seat guests at two tables so that no two enemies share one. Seat the first anywhere; then everybody else's place follows by force.
time: O(nodes + edges)
space: O(nodes)
brute: Try all 2ⁿ ways to split the nodes. | O(2ⁿ · edges) | O(n)
spot: Two teams, two tables, two colours | Every decision forces the next ones
trap: The graph can have several parts, so start from every uncoloured node | A circle with an odd number of nodes is always a contradiction
hint: If one node is blue, what do you know about its neighbours? | How does a contradiction show up?
"""
def is_bipartite(graph):
    color = {}
    for start in range(len(graph)):
        if start in color:
            continue
        color[start] = 0  #: Nothing forces node {start}, so give it colour A.
        stack = [start]
        while stack:
            node = stack.pop()
            for other in graph[node]:
                if other not in color:
                    color[other] = 1 - color[node]  #_ 1 - color[node] #: {other} is next to {node}, so it must get colour {"AB"[color[other]]}.
                    stack.append(other)
                elif color[other] == color[node]:  #_ color[other] == color[node]
                    return False  #: {node} and {other} are neighbours with the same colour. Impossible.
    return True

# view: net(len(graph), dict(enumerate(graph)), seen=[k for k, v in color.items() if v == 0], done=[k for k, v in color.items() if v == 1], caps={k: 'AB'[v] for k, v in color.items()}, on={(node, other): 'a'})
# demo: is_bipartite([[1, 3], [0, 2], [1, 3, 4], [0, 2], [2, 5], [4]])
# test: is_bipartite([[1, 3], [0, 2], [1, 3], [0, 2]]) is True
# test: is_bipartite([[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]) is False
# test: is_bipartite([[], [2], [1]]) is True

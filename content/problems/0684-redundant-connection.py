"""
684. Redundant Connection
level: medium
pattern: Graphs
tags: union-find
lessons: union-find, cycle-detection-undirected, kruskals
name: Union-find
task: A tree with n nodes got one extra edge. Return the edge that can be removed so that it is a tree again; if there are several, the one that comes last in the list.
idea: Add the edges one by one and keep track of which nodes are already connected. The first edge between two nodes of the same group closes a circle, so it is the extra one.
eli5: Connect islands with bridges. A bridge between two islands you could already walk between is a waste.
time: O(n · α(n)), practically O(n)
space: O(n)
brute: Before adding each edge, search for an existing way between its ends. | O(n²) | O(n)
spot: Edges arrive one at a time and you ask "already connected?" | Exactly one edge too many
trap: Nodes count from 1 | Compare the group leaders, not the nodes themselves
hint: When does a new edge create a circle? | Which structure answers "same group?" almost instantly?
"""
def find_redundant(edges):
    leader = {}
    def find(x):
        while leader.setdefault(x, x) != x:
            leader[x] = leader[leader[x]]
            x = leader[x]  #_ leader[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:  #_ ra == rb
            return [a, b]  #: {a} and {b} both belong to the group of {ra}. This edge closes a circle.
        leader[ra] = rb  #_ rb #: {a} and {b} were in different groups. Join them.
        added = (a, b)

# view: net(sorted({x for e in edges for x in e}), edges, on={**{tuple(e): 'd' for e in trail(added)}, (a, b): 'a'}, hot=[a, b]), bag(leader)
# demo: find_redundant([[1, 2], [3, 4], [2, 3], [1, 4], [1, 5]])
# test: find_redundant([[1, 2], [1, 3], [2, 3]]) == [2, 3]
# test: find_redundant([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]) == [1, 4]
# test: find_redundant([[1, 2], [2, 1]]) == [2, 1]

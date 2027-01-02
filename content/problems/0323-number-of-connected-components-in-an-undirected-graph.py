"""
323. Number of Connected Components in an Undirected Graph
level: medium
pattern: Graphs
premium: yes
tags: union-find, depth-first-search
lessons: union-find
name: Union-find
task: A graph has n nodes and a list of undirected edges. Count how many separate parts it has.
idea: Begin with n parts, every node on its own. Each edge that joins two different parts lowers the count by one; an edge inside a part changes nothing.
eli5: At a party everybody starts alone. Each handshake between two groups merges them, so there is one group less.
time: O(n + edges · α(n))
space: O(n)
brute: Start a search from every unvisited node. | O(n + edges) | O(n + edges)
spot: Count groups while connections are added | New edges may still arrive later
trap: Only subtract when the leaders differ | Attach leader to leader, not node to node
hint: How many parts are there before you look at any edge? | When does an edge reduce that number?
"""
def count_components(n, edges):
    leader, parts = list(range(n)), n  #_ n #: Without edges every node is its own part: {n} parts.
    def find(x):
        while leader[x] != x:  #_ leader[x] != x
            x = leader[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            leader[ra] = rb
            parts -= 1  #_ parts -= 1 #: {a} and {b} were in different parts. Joined: {parts} left.
        else:
            pass  #: {a} and {b} are already in the same part. Nothing changes.
        added = (a, b)
    return parts

# view: net(n, edges, on={**{e: 'd' for e in trail(added)}, (a, b): 'a'}, hot=[a, b]), row(leader), show(parts=parts)
# demo: count_components(6, [[0, 1], [1, 2], [0, 2], [3, 4]])
# test: count_components(5, [[0, 1], [1, 2], [3, 4]]) == 2
# test: count_components(5, [[0, 1], [1, 2], [2, 3], [3, 4]]) == 1
# test: count_components(3, []) == 3

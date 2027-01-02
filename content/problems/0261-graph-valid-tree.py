"""
261. Graph Valid Tree
level: medium
pattern: Graphs
premium: yes
tags: union-find, depth-first-search
lessons: cycle-detection-undirected, union-find
task: A graph has n nodes and a list of undirected edges. Decide whether it is a tree: everything connected and no circle.
idea: A tree with n nodes has exactly n - 1 edges. With the right number of edges, one property follows from the other, so it is enough to check that a walk reaches every node.
eli5: To connect n houses you need n - 1 roads. If you have exactly that many and can still reach every house, no road was wasted on a loop.
time: O(n)
space: O(n)
brute: Check separately for circles and for connection. | O(n + edges) | O(n)
spot: "Is this a tree?" | Counting edges saves half of the work
trap: The number of edges alone is not enough: a triangle plus a lonely node has n - 1 edges too | A single node without edges is a tree
hint: How many edges does a tree with 5 nodes have? | If the count is right, what is left to check?
"""
def valid_tree(n, edges):
    if len(edges) != n - 1:  #_ n - 1
        return False
    near = {i: [] for i in range(n)}
    for a, b in edges:
        near[a].append(b)
        near[b].append(a)  #_ near[b].append(a)
    seen, stack = {0}, [0]  #: {n} nodes and {len(edges)} edges: the count is right. Now see whether everything can be reached from node 0.
    while stack:
        node = stack.pop()
        for other in near[node]:
            if other not in seen:
                seen.add(other)
                stack.append(other)
        freed = None  #: From {node} we know {near[node]}. Reached so far: {sorted(seen)}.
    return len(seen) == n  #_ len(seen) == n #: {"All nodes were reached: it is a tree" if len(seen) == n else "Some node was never reached: not a tree"}.

# view: net(n, edges, hot=node, done=seen), row(stack)
# demo: valid_tree(6, [[0, 1], [0, 2], [2, 3], [2, 4], [4, 5]])
# test: valid_tree(5, [[0, 1], [0, 2], [0, 3], [1, 4]]) is True
# test: valid_tree(5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]) is False
# test: valid_tree(4, [[0, 1], [1, 2], [0, 2]]) is False
# test: valid_tree(1, []) is True

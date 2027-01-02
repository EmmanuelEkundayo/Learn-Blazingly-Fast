"""
133. Clone Graph
level: medium
pattern: Graphs
tags: depth-first-search, hash-table
lessons: dfs-graph, hash-table-internals
name: Old node to new node
task: You hold one node of a connected graph; each node knows its neighbours. Make a complete copy of the graph and return the copy of your node.
idea: Keep a dictionary from every original node to its copy. It serves as the visited list and lets you connect a copy to copies that already exist.
eli5: To redraw a map of friends, draw each person the first time you meet them, keep a list of who is drawn, and then only add the lines.
time: O(nodes + edges)
space: O(nodes)
brute: Copy recursively without remembering anything, which runs forever on a cycle. | never ends | -
spot: A structure with cycles must be copied | You meet the same node on several ways
trap: Store the copy in the dictionary before visiting the neighbours | The graph can be empty
hint: What happens if you copy neighbours recursively and the graph has a cycle? | What do you look up when you reach a node for the second time?
"""
def clone_graph(node):
    twin = {}
    def copy(old):
        if old in twin:  #_ old in twin
            return twin[old]
        new = twin[old] = Node(old.val)  #: First visit to {old.val}: make a copy and remember it.
        for other in old.neighbors:
            new.neighbors.append(copy(other))  #_ copy(other) #: Connect the copy of {old.val} with the copy of {other.val}.
        return new
    return copy(node) if node else None

# setup: class Node:
# setup:     def __init__(self, val=0, neighbors=None):
# setup:         self.val, self.neighbors = val, neighbors or []
# setup: def graph(adjacent):
# setup:     made = [Node(i + 1) for i in range(len(adjacent))]
# setup:     for node, others in zip(made, adjacent):
# setup:         node.neighbors = [made[o - 1] for o in others]
# setup:     return made[0] if made else None
# setup: def lists(node):
# setup:     found, todo = {}, [node] if node else []
# setup:     while todo:
# setup:         n = todo.pop()
# setup:         if n.val not in found:
# setup:             found[n.val] = [x.val for x in n.neighbors]
# setup:             todo += n.neighbors
# setup:     return [found[k] for k in sorted(found)]
# view: net(sorted(lists_of(node)), lists_of(node), hot=old.val if old else None, done=[n.val for n in twin]), bag({n.val: [x.val for x in t.neighbors] for n, t in twin.items()}, label='copies')
# draw: def lists_of(node):
# draw:     found, todo = {}, [node]
# draw:     while todo:
# draw:         n = todo.pop()
# draw:         if n.val not in found:
# draw:             found[n.val] = [x.val for x in n.neighbors]
# draw:             todo += n.neighbors
# draw:     return found
# demo: lists(clone_graph(graph([[2, 4], [1, 3], [2, 4], [1, 3]])))
# test: g = graph([[2, 4], [1, 3], [2, 4], [1, 3]]); c = clone_graph(g); c is not g and lists(c) == [[2, 4], [1, 3], [2, 4], [1, 3]]
# test: lists(clone_graph(graph([[]]))) == [[]]
# test: clone_graph(None) is None

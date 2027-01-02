"""
102. Binary Tree Level Order Traversal
level: medium
pattern: Trees
tags: tree, breadth-first-search
lessons: bfs-tree
name: Queue, one level at a time
task: Return the values of a binary tree level by level, each level as its own list from left to right.
idea: A queue visits nodes in the right order. To keep the levels apart, note how many nodes are in the queue when a level starts: exactly those belong to it.
eli5: Take a school photo row by row: first count who stands in the row, take the picture, and let them send in their children for the next row.
time: O(n)
space: O(width of the tree)
brute: For each depth, walk the whole tree and collect the nodes there. | O(n · h) | O(h)
spot: The answer is grouped by distance from the root | The word "level" appears
trap: Read the size of the queue before the inner loop, because it grows inside | Use a deque: list.pop(0) is O(n)
hint: In which order does a queue hand out the nodes? | How many nodes in the queue belong to the current level at the moment it starts?
"""
from collections import deque

def level_order(root):
    out, queue = [], deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):  #_ len(queue)
            node = queue.popleft()  #_ queue.popleft()
            level.append(node.val)
            for child in (node.left, node.right):
                if child:
                    queue.append(child)
        out.append(level)  #: Level {len(out)} is {level}. Its children are waiting in the queue: {[n.val for n in queue] or "none"}.
    return out

# view: tree(top, seen=list(queue), done=[n for n in nodes(top) if any(n.val in l for l in out)]), row([n.val for n in queue], label='queue'), row(out)
# demo: level_order(tree([3, 9, 20, 5, None, 15, 7, None, 1]))
# test: level_order(tree([3, 9, 20, None, None, 15, 7])) == [[3], [9, 20], [15, 7]]
# test: level_order(tree([1])) == [[1]]
# test: level_order(None) == []

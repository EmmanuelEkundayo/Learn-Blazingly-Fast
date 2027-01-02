"""
199. Binary Tree Right Side View
level: medium
pattern: Trees
tags: tree, breadth-first-search
lessons: bfs-tree
name: Level by level
task: You stand on the right side of a binary tree. Return the values you can see, from top to bottom.
idea: From the right you see exactly one node per level: the last one. Walk level by level and keep the last value of each.
eli5: Look at a theatre from the side: in every row you only see the person in the outermost seat.
time: O(n)
space: O(width of the tree)
brute: Collect all levels completely, then take the last value of each. | O(n) | O(n)
spot: One value per level is needed | The answer depends on the position within a level
trap: A left branch that is longer than the right one is visible at the bottom, so following right children is not enough | Count the level size before adding children
hint: How many nodes of each level can you see? | If a level is read from left to right, which one is it?
"""
from collections import deque

def right_side_view(root):
    visible, queue = [], deque([root] if root else [])
    while queue:
        size = len(queue)
        for i in range(size):
            node = queue.popleft()
            if i == size - 1:  #_ size - 1
                visible.append(node.val)  #_ node.val #: {node.val} is the last of the {size} node{"s" if size > 1 else ""} on this level, so it can be seen from the right.
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
    return visible

# view: tree(top, hot=node, seen=list(queue), done=[n for n in trail(node)]), row(visible)
# demo: right_side_view(tree([1, 2, 3, None, 5, None, 4, 6]))
# test: right_side_view(tree([1, 2, 3, None, 5, None, 4])) == [1, 3, 4]
# test: right_side_view(tree([1, 2, 3, 4])) == [1, 3, 4]
# test: right_side_view(None) == []

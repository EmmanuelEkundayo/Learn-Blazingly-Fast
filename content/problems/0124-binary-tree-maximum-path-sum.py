"""
124. Binary Tree Maximum Path Sum
level: hard
pattern: Trees
tags: tree, depth-first-search, dynamic-programming
lessons: tree-dp, tree-diameter, kadanes-algorithm
task: A path goes from node to node along edges and visits no node twice. Values can be negative. Find the largest sum a path in the tree can have.
idea: At each node there are two different numbers: the best path that bends here (left + node + right) goes into the record, and the best one that can continue upward (node + one side) goes to the parent.
eli5: Every village on a mountain counts the gold on the best trail through it. But to the village above it can only offer one arm of the trail, since a trail cannot fork.
time: O(n)
space: O(h)
brute: Start at every node and try all paths. | O(n²) | O(h)
spot: The best result may bend at any node | What is reported upward is not the same as the local result
trap: A side with a negative sum is better left out: use max(side, 0) | Start the record with the root's value, not 0, as all values may be negative
hint: What does the best path look like if its highest node is the current one? | Which part of it could the parent still use?
"""
def max_path_sum(root):
    best = root.val
    def gain(node):
        nonlocal best
        if not node:
            return 0
        left = max(gain(node.left), 0)  #_ 0
        right = max(gain(node.right), 0)
        best = max(best, left + node.val + right)  #_ left + node.val + right #: Bending at {node.val}: {left} + {node.val} + {right} = {left + node.val + right}. The record is {best}.
        up = node.val + max(left, right)  #_ max(left, right) #: To its parent, {node.val} can offer only one side: {node.val} + {max(left, right)} = {up}.
        return up
    gain(root)
    return best

# view: tree(top, hot=node, done=trail(node, up), caps=trail(node, up)), show(best=best)
# demo: max_path_sum(tree([-10, 9, 20, None, None, 15, 7]))
# test: max_path_sum(tree([1, 2, 3])) == 6
# test: max_path_sum(tree([-10, 9, 20, None, None, 15, 7])) == 42
# test: max_path_sum(tree([-3])) == -3
# test: max_path_sum(tree([2, -1, -2])) == 2

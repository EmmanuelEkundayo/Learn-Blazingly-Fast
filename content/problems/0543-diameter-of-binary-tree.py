"""
543. Diameter of Binary Tree
level: easy
pattern: Trees
tags: tree, depth-first-search
lessons: tree-diameter, dfs-postorder
task: Find the longest path between any two nodes of a binary tree, counted in edges. It does not have to go through the root.
idea: The longest path that bends at a node is the depth on its left plus the depth on its right. While computing depths anyway, check this sum at every node.
eli5: Every joint in a mobile asks: how long is the string from my lowest left tip up to me and down to my lowest right tip? The longest answer wins.
time: O(n)
space: O(h)
brute: Compute both depths again from scratch at every node. | O(n²) | O(h)
spot: The best result can sit anywhere in the tree | What a node reports upward differs from what it contributes to the answer
trap: Return the depth, not the diameter, to the parent | The path is counted in edges, so no extra 1 is added
hint: If a longest path has its highest point at some node, how long is it? | Which value does the parent need from its child?
"""
def diameter(root):
    best = 0
    def depth(node):
        nonlocal best
        if not node:
            return 0
        left, right = depth(node.left), depth(node.right)
        best = max(best, left + right)  #_ left + right #: Through node {node.val}: {left} edge{"s" if left != 1 else ""} on the left plus {right} on the right = {left + right}. The best is {best}.
        down = 1 + max(left, right)  #_ 1 + max(left, right)
        return down
    depth(root)
    return best

# view: tree(top, hot=node, done=trail(node, left), caps=trail(node, 1 + max(left, right) if right is not None else None)), show(best=best)
# demo: diameter(tree([1, 2, 3, 4, 5, None, None, 6, None, None, 7]))
# test: diameter(tree([1, 2, 3, 4, 5])) == 3
# test: diameter(tree([1, 2])) == 1
# test: diameter(tree([1])) == 0
# test: diameter(tree([1, 2, None, 3, 4, 5, None, None, 6])) == 4

"""
104. Maximum Depth of Binary Tree
level: easy
pattern: Trees
tags: tree, depth-first-search, recursion
lessons: dfs-postorder, bfs-tree
task: How many nodes lie on the longest way from the root of a binary tree down to a leaf?
idea: A tree is one level deeper than its deeper subtree. Ask both children for their depth, take the larger and add one.
eli5: Ask your two children how many generations follow below them. Take the bigger number and add yourself.
time: O(n)
space: O(h) for a tree of height h
brute: Collect every way from the root to a leaf and measure the longest. | O(n · h) | O(n · h)
spot: The answer for a tree follows from the answers for its two subtrees | You need a height or a longest way down
trap: The empty tree has depth 0, which is also what stops the recursion | A very deep tree can exceed Python's recursion limit
hint: If you knew the depth of both subtrees, what would the depth of the tree be? | What is the depth of a tree without nodes?
"""
def max_depth(root):
    if not root:
        return 0  #_ 0
    left = max_depth(root.left)
    right = max_depth(root.right)
    depth = 1 + max(left, right)  #_ 1 + max(left, right) #: Node {root.val}: its subtrees have depth {left} and {right}, so it has 1 + {max(left, right)} = {depth}.
    return depth

# view: tree(top, hot=root, done=trail(root, depth), caps=trail(root, depth))
# demo: max_depth(tree([3, 9, 20, None, None, 15, 7, 4]))
# test: max_depth(tree([3, 9, 20, None, None, 15, 7])) == 3
# test: max_depth(tree([1, None, 2])) == 2
# test: max_depth(None) == 0

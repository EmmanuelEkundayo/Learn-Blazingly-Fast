"""
226. Invert Binary Tree
level: easy
pattern: Trees
tags: binary-tree, recursion, dfs
lessons: dfs-preorder, bfs-tree
task: Mirror a binary tree: every left child becomes the right child and the other way round. Return the root.
idea: Mirroring a tree is swapping the two children and then mirroring each of them. The same small job repeats at every node.
eli5: You hold a family photo up to a mirror. Every pair of siblings changes sides, and so do their own children.
time: O(n)
space: O(h), the height of the tree
brute: Collect every level into a list and rebuild the tree with each level reversed. | O(n) | O(n)
spot: The same change applies to every node | A tree can be solved by solving both subtrees the same way
trap: Swap both children in one statement or keep a copy; otherwise one side is overwritten | Don't forget the empty tree
hint: What has to happen at a single node? | After swapping the children of a node, what is left to do for each child?
"""
def invert_tree(root):
    if not root:
        return None
    root.left, root.right = root.right, root.left  #_ root.right, root.left #: Swap the two sides below {root.val}.
    invert_tree(root.left)
    invert_tree(root.right)
    return root  #: Everything below {root.val} is mirrored.

# view: tree(top, hot=root)
# demo: invert_tree(tree([4, 2, 7, 1, 3, 6, 9]))
# test: levels(invert_tree(tree([4, 2, 7, 1, 3, 6, 9]))) == [4, 7, 2, 9, 6, 3, 1]
# test: levels(invert_tree(tree([2, 1, 3]))) == [2, 3, 1]
# test: invert_tree(None) is None

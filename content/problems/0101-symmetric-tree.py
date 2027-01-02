"""
101. Symmetric Tree
level: easy
pattern: Trees
tags: tree, depth-first-search
lessons: dfs-preorder, bfs-tree
task: Decide whether a binary tree is its own mirror image.
idea: Compare two nodes that should mirror each other. Their values must match, the outer children must mirror each other and so must the inner ones.
eli5: Hold a mirror in the middle of the tree. What one hand touches on the far left, the other hand must touch on the far right.
time: O(n)
space: O(h)
brute: Make a mirrored copy and compare the two trees. | O(n) | O(n)
spot: Two parts of one tree are compared in opposite directions | You need a helper with two arguments
trap: Pair left with right, not left with left | Every level being a palindrome of values is not enough if you ignore empty places
hint: Which node must equal the left child of the left subtree? | What does a helper need as input to compare two places at once?
"""
def is_symmetric(root):
    def mirror(a, b):
        if not a and not b:
            return True
        if not a or not b or a.val != b.val:
            return False  #: {f"{a.val} and {b.val} are different" if a and b else "Only one side has a node here"}: not symmetric.
        pair = (a, b)  #: {a.val} on the left matches {b.val} on the right. Compare their outer and inner children.
        return mirror(a.left, b.right) and mirror(a.right, b.left)  #_ mirror(a.right, b.left)
    return mirror(root.left, root.right)  #_ root.left, root.right

# view: tree(top, hot=[a, b], done=[x for p in trail(pair) for x in p])
# demo: is_symmetric(tree([1, 2, 2, 3, 4, 4, 3, 5, 6, 7, None, 7, None, 6, 5]))
# test: is_symmetric(tree([1, 2, 2, 3, 4, 4, 3])) is True
# test: is_symmetric(tree([1, 2, 2, None, 3, None, 3])) is False
# test: is_symmetric(tree([1])) is True

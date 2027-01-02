"""
222. Count Complete Tree Nodes
level: easy
pattern: Trees
tags: binary-tree, binary-search
lessons: dfs-preorder, binary-search
name: Compare the two outer edges
task: In a complete binary tree every level is full, except that the last one may have gaps on the right. Count the nodes faster than by visiting all of them.
idea: If the left and right edge of a subtree are equally long, it is full, and a formula gives its size. Otherwise split it. One of its two sides is always full.
eli5: To count the seats in a full cinema, you multiply rows and seats. Only in the last, half-empty row do you have to look closer.
time: O(log² n)
space: O(log n)
brute: Visit every node. | O(n) | O(log n)
spot: The shape of the tree is known | Faster than O(n) is asked
trap: This only works for complete trees | 2 to the power of the height, minus 1, not plus 1
hint: How many nodes does a full tree with 3 levels have? | How can you see that a subtree is full without visiting all of it?
"""
def count_nodes(root):
    left = right = root
    height = 0
    while right:
        left, right, height = left.left, right.right, height + 1  #_ left.left, right.right, height + 1
    if not left:  #_ not left
        return 2 ** height - 1  #_ 2 ** height - 1 #: {f"Below {root.val}, both edges have {height} node{'s' * (height > 1)}. It is full: 2^{height} - 1 = {2 ** height - 1}." if root else "An empty place counts 0."}
    split = root  #: Below {root.val}, the left edge is longer than the right one. Count it and both sides on their own.
    return 1 + count_nodes(root.left) + count_nodes(root.right)

# view: tree(top, hot=root, seen=nodes(root), done=[n for r, full in trail(root, not split if root else None).items() if full for n in nodes(r)], caps=trail(root, f'{2 ** height - 1}' if not split and root else None, 'n'))
# demo: count_nodes(tree([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]))
# test: count_nodes(tree([1, 2, 3, 4, 5, 6])) == 6
# test: count_nodes(None) == 0
# test: count_nodes(tree([1])) == 1
# test: [count_nodes(tree(list(range(n)))) for n in range(1, 20)] == list(range(1, 20))

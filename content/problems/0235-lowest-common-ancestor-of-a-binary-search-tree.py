"""
235. Lowest Common Ancestor of a Binary Search Tree
level: medium
pattern: Trees
tags: tree, binary-search-tree
lessons: bst-operations, lowest-common-ancestor
task: In a binary search tree, find the deepest node that has both of two given nodes below it. A node counts as below itself.
idea: The order of the tree shows the way: if both values are smaller, go left; if both are larger, go right. The first node where they part ways is the answer.
eli5: Two people take the same route until a fork where one turns left and the other right. That fork is the last place they share.
time: O(h)
space: O(1)
brute: Write down the path to each node and compare the paths. | O(h) | O(h)
spot: The tree is a search tree, so values tell you directions | You need the last common point of two paths
trap: One of the two nodes can be the answer itself | This shortcut does not work in an ordinary binary tree
hint: Where are both nodes if both are smaller than the root? | When can you be sure that you have gone far enough?
"""
def lca_bst(root, p, q):
    node = root  #: Start at the root. We look for the last shared node on the ways to {p.val} and {q.val}.
    while True:
        if p.val < node.val and q.val < node.val:  #_ q.val < node.val
            node = node.left  #: Both {p.val} and {q.val} are smaller, so go left to {node.val}.
        elif p.val > node.val and q.val > node.val:
            node = node.right  #_ node.right #: Both {p.val} and {q.val} are larger, so go right to {node.val}.
        else:
            return node  #: {p.val} and {q.val} part ways at {node.val}{" (one of them is this node)" if node in (p, q) else ""}. This is the deepest shared node.

# view: tree(top, hot=node, seen=[p, q])
# demo: t = tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5])
# demo: lca_bst(t, find(t, 3), find(t, 5)).val
# test: a = tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]); lca_bst(a, find(a, 2), find(a, 8)).val == 6
# test: a = tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]); lca_bst(a, find(a, 2), find(a, 4)).val == 2
# test: a = tree([2, 1]); lca_bst(a, find(a, 2), find(a, 1)).val == 2

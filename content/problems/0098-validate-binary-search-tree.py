"""
98. Validate Binary Search Tree
level: medium
pattern: Trees
tags: tree, binary-search-tree
lessons: bst-operations, dfs-inorder
name: Pass down the allowed range
task: Check whether a binary tree is a proper search tree: everything left of a node is smaller, everything right of it is larger.
idea: Each step down narrows the allowed range: going left sets a new upper limit, going right a new lower one. Every node only has to fit into its own range.
eli5: Every door you go through adds a rule: "from here on, only numbers below 8", "from here on, only numbers above 3". A number that breaks a rule is in the wrong room.
time: O(n)
space: O(h)
brute: For every node, search both subtrees for values that break the rule. | O(n²) | O(h)
spot: A rule concerns all ancestors, not only the parent | You can pass limits down
trap: Comparing a node only with its children misses errors further down | Equal values are not allowed, so the limits are exclusive
hint: Why is [5, 4, 6, null, null, 3, 7] wrong although every child fits its parent? | Which limits does the left child of a node inherit?
"""
def is_valid_bst(root):
    def fits(node, low, high):
        if not node:
            return True
        if not low < node.val < high:  #_ low < node.val < high
            return False  #: {node.val} must be between {low} and {high}. It is not, so this is no search tree.
        okay = node  #: {node.val} lies between {low if low > float("-inf") else "-∞"} and {high if high < float("inf") else "∞"}. Fine.
        return fits(node.left, low, node.val) and fits(node.right, node.val, high)  #_ node.right, node.val, high
    return fits(root, float("-inf"), float("inf"))

# view: tree(top, hot=node, done=trail(okay)), show(low=low, high=high)
# demo: is_valid_bst(tree([8, 4, 12, 2, 9, 10, 14]))
# test: is_valid_bst(tree([2, 1, 3])) is True
# test: is_valid_bst(tree([5, 1, 4, None, None, 3, 6])) is False
# test: is_valid_bst(tree([5, 4, 6, None, None, 3, 7])) is False
# test: is_valid_bst(tree([2, 2, 2])) is False

"""
450. Delete Node in a BST
level: medium
pattern: Trees
slug: delete-node-in-a-bst
tags: tree, binary-search-tree
lessons: bst-operations
task: Remove a value from a binary search tree, if it is there, and return the root. The result must still be a search tree.
idea: With at most one child, the node is replaced by that child. With two, copy in the next larger value, which is the leftmost of the right subtree, and delete that one instead.
eli5: When the head of a department leaves, the best replacement is the next person in the ranking. Move that person up and fill their old, easier place.
time: O(h)
space: O(h)
brute: Collect all values except one and build a new tree. | O(n) | O(n)
spot: A change must keep the order of a search tree | A hard case can be turned into an easy one
trap: Assign the result of the recursive call back to the child | The replacement has no left child, so its own deletion is always easy
hint: What do you do if the node has no child, or just one? | Which value could take the place of a node with two children without breaking the order?
"""
def delete_node(root, key):
    if not root:
        return None
    if key < root.val:
        root.left = delete_node(root.left, key)
    elif key > root.val:
        root.right = delete_node(root.right, key)  #_ delete_node(root.right, key)
    else:
        found = root  #: Found {key}. {"It has two children, so it needs a replacement." if root.left and root.right else "It has at most one child, which can move up."}
        if not root.left:
            return root.right  #_ root.right #: {root.val} has no left child. {f"Its right child {root.right.val} takes its place." if root.right else "Nothing hangs below it, so it just goes."}
        if not root.right:
            return root.left  #: {root.val} has no right child, so its left child {root.left.val} takes its place.
        after = root.right
        while after.left:
            after = after.left
        root.val = after.val  #_ after.val #: The next larger value is {after.val}: once right, then left as far as possible. Copy it up.
        root.right = delete_node(root.right, after.val)  #: The old {after.val} further down is gone too. The tree is in order again.
    return root

# view: tree(top, hot=root, seen=after), show(key=key)
# demo: delete_node(tree([8, 4, 12, 2, 6, 10, 14, None, None, 5, 7]), 4)
# test: levels(delete_node(tree([5, 3, 6, 2, 4, None, 7]), 3)) == [5, 4, 6, 2, None, None, 7]
# test: levels(delete_node(tree([5, 3, 6, 2, 4, None, 7]), 0)) == [5, 3, 6, 2, 4, None, 7]
# test: delete_node(None, 1) is None
# test: levels(delete_node(tree([2, 1, 3]), 2)) == [3, 1]

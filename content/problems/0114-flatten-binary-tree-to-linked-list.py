"""
114. Flatten Binary Tree to Linked List
level: medium
pattern: Trees
tags: tree, linked-list
lessons: dfs-preorder, morris-traversal
name: Rewire without a stack
task: Turn a binary tree into a chain in place: every node uses only its right arrow, and the order is that of a preorder walk.
idea: In preorder the right subtree comes after everything on the left. So hang it on the last node of the left side, then move the whole left side to the right.
eli5: A folder with two piles has to become one pile: put the right pile under the last sheet of the left one, then push the left pile over.
time: O(n)
space: O(1)
brute: Collect the nodes in preorder and link them one after the other. | O(n) | O(n)
spot: A tree has to be rewired without extra memory | The order you need is that of a known walk
trap: Set the left arrow to nothing | The last node of the left side is its rightmost one
hint: After which node does the right subtree come in preorder? | How do you reach that node?
"""
def flatten(root):
    node = root
    while node:
        if node.left:
            last = node.left
            while last.right:  #_ last.right
                last = last.right
            last.right = node.right  #_ node.right #: In preorder, {last.val} is the last node on the left of {node.val}. {"Hang the right side of " + str(node.val) + " below it." if node.right else "There is no right side to move."}
            node.right, node.left = node.left, None  #_ node.left, None #: Move the whole left side of {node.val} over to the right.
        node = node.right
    return root

# view: tree(top, still=True, hot=node, seen=last)
# demo: flatten(tree([1, 2, 5, 3, 4, None, 6]))
# test: levels(flatten(tree([1, 2, 5, 3, 4, None, 6]))) == [1, None, 2, None, 3, None, 4, None, 5, None, 6]
# test: flatten(None) is None
# test: levels(flatten(tree([1, 2]))) == [1, None, 2]

"""
700. Search in a Binary Search Tree
level: easy
pattern: Trees
tags: binary-search-tree
lessons: bst-operations, binary-search
name: Go left or right
task: Find the node with a given value in a binary search tree, and return it with everything below it. Return nothing if the value is not there.
idea: In a search tree everything smaller is on the left and everything larger on the right. So one comparison tells you which half to forget.
eli5: Looking up a word in a dictionary: you open it somewhere and know right away whether to go on towards the front or the back.
time: O(height)
space: O(1)
brute: Look at every node. | O(n) | O(height)
spot: The tree is sorted | Look for one value
trap: The tree may be lopsided, and then it takes up to n steps | Stop when you fall off the tree
hint: You look for 4 and stand on 8. Where can it be? | You need no recursion, only a pointer that moves down.
"""
def search_bst(root, val):
    node = root
    while node and node.val != val:  #_ node.val != val
        if val < node.val:
            here = node  #: {val} is smaller than {node.val}, so it can only be on the left.
            node = node.left  #_ node = node.left
        else:
            here = node  #: {val} is larger than {node.val}, so it can only be on the right.
            node = node.right  #_ node = node.right
    return node  #: {f"Here is {val}." if node else f"Here the tree ends. {val} is not in it."}

# view: tree(top, hot=node, dim=[n for n in nodes(top) if node and n not in nodes(node)]), show(val=val)
# demo: search_bst(tree([8, 3, 12, 1, 6, 10, 14, None, None, 4, 7]), 4)
# test: levels(search_bst(tree([4, 2, 7, 1, 3]), 2)) == [2, 1, 3]
# test: search_bst(tree([4, 2, 7, 1, 3]), 5) is None
# test: search_bst(tree([1, None, 2]), 2).val == 2

"""
230. Kth Smallest Element in a BST
level: medium
pattern: Trees
slug: kth-smallest-element-in-a-bst
tags: tree, binary-search-tree
lessons: dfs-inorder, bst-operations
name: In-order walk with a stack
task: Return the k-th smallest value of a binary search tree.
idea: Visiting a search tree in the order left, node, right gives the values sorted. Do it with your own stack and you can stop right at the k-th one.
eli5: Read a family tree strictly from left to right like a line of text. The numbers come out in order, and you stop at the third.
time: O(h + k)
space: O(h)
brute: Collect all values, sort them and take the k-th. | O(n log n) | O(n)
spot: A search tree and a question about rank or order | You want to stop early
trap: After visiting a node, continue with its right subtree, not its parent | k counts from 1
hint: Which node of a search tree holds the smallest value? | After that one, where is the next larger value?
"""
def kth_smallest(root, k):
    stack, node = [], root
    while True:
        while node:
            stack.append(node)
            node = node.left  #_ node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val  #: {node.val} is next in order, and the counter has reached zero. This is the answer.
        out = node  #: Going left as far as possible gives {node.val}, the next smallest value. {k} more to go.
        node = node.right  #_ node.right

# view: tree(top, hot=node, seen=stack, done=trail(out)), row([n.val for n in stack], label='stack'), show(k=k)
# demo: kth_smallest(tree([6, 3, 8, 1, 4, 7, 9, None, 2]), 4)
# test: kth_smallest(tree([3, 1, 4, None, 2]), 1) == 1
# test: kth_smallest(tree([5, 3, 6, 2, 4, None, None, 1]), 3) == 3
# test: kth_smallest(tree([1]), 1) == 1

"""
94. Binary Tree Inorder Traversal
level: easy
pattern: Trees
tags: tree, depth-first-search, stack
lessons: dfs-inorder, morris-traversal
name: Your own stack
task: Return the values of a binary tree in the order left subtree, node, right subtree, without using recursion.
idea: A stack remembers the nodes whose left side you are still exploring. When you cannot go further left, the top of the stack is the next node to visit.
eli5: Explore a cave by always taking the left tunnel and dropping a pebble at every fork. At a dead end, return to the last pebble, look at the fork, and take its right tunnel.
time: O(n)
space: O(h)
brute: Recursion does the same with a hidden stack. | O(n) | O(h)
spot: You need to pause in the middle of a traversal | Recursion is not allowed or too deep
trap: The loop must go on while there is a node or a filled stack | Move to the right child even if it is missing; the next round handles that
hint: Which node is the first one you may visit? | What do you have to remember on the way down to it?
"""
def inorder(root):
    out, stack, node = [], [], root
    while node or stack:  #_ node or stack
        while node:
            stack.append(node)  #: Put {node.val} aside and try its left child first.
            node = node.left
        node = stack.pop()
        out.append(node.val)  #: Nothing further left. Take {node.val} from the stack and visit it, then look right.
        node = node.right  #_ node.right
    return out

# view: tree(top, hot=node, seen=stack, done=[n for n in nodes(top) if n.val in out]), row([n.val for n in stack], label='stack'), row(out)
# demo: inorder(tree([5, 2, 7, 1, 4, None, 9]))
# test: inorder(tree([1, None, 2, 3])) == [1, 3, 2]
# test: inorder(None) == []
# test: inorder(tree([4, 2, 6, 1, 3, 5, 7])) == [1, 2, 3, 4, 5, 6, 7]

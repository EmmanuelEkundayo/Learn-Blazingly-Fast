"""
173. Binary Search Tree Iterator
level: medium
pattern: Trees
tags: binary-search-tree, stack, design, iterator
lessons: dfs-inorder, bst-operations
name: Pause the walk with a stack
task: Build an iterator over a binary search tree. next() returns the values from small to large, has_next() tells whether there are more. Use only as much memory as the tree is high.
idea: Inorder visits a search tree from small to large. Do the walk with your own stack, and you can pause it after every node.
eli5: Reading a book with sticky notes: each note marks a chapter to come back to. The top note is always where you go on.
time: O(1) per call on average
space: O(height)
brute: Write all values into a list first. | O(n) at the start | O(n)
spot: Sorted order from a search tree | A walk that has to be interrupted
trap: After a node comes the leftmost node of its right side, not its right child | A single call can take longer, only the average is constant
hint: Which node holds the smallest value, and what lies on the way to it? | After returning a node, which part of the tree comes next?
"""
class BSTIterator:
    def __init__(self, root):
        self.stack = []
        self.dive(root)

    def dive(self, node):
        while node:
            self.stack.append(node)  #_ self.stack.append(node) #: Put {node.val} on the stack{" and go left" if node.left else ". There is nothing smaller below it"}.
            node = node.left  #_ node = node.left

    def next(self):
        small = self.stack.pop()  #: The top of the stack is the next value: {small.val}.
        self.dive(small.right)  #_ small.right
        return small.val

    def has_next(self):
        return bool(self.stack)

# view: tree(top, hot=small, seen=self.stack, done=trail(small, True)), row([n.val for n in self.stack], label='stack')
# demo: it = BSTIterator(tree([7, 3, 15, None, 5, 9, 20]))
# demo: [it.next() for _ in range(5)]
# test: it = BSTIterator(tree([7, 3, 15, None, None, 9, 20])); [it.next(), it.next(), it.has_next(), it.next(), it.next(), it.next(), it.has_next()] == [3, 7, True, 9, 15, 20, False]
# test: it = BSTIterator(tree([2, 1, 3])); out = []; exec("while it.has_next(): out.append(it.next())"); out == [1, 2, 3]
# test: BSTIterator(None).has_next() is False

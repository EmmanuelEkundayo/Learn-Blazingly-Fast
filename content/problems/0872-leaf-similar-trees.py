"""
872. Leaf-Similar Trees
level: easy
pattern: Trees
tags: binary-tree, depth-first-search
lessons: dfs-preorder
name: Collect the leaves in order
task: Read the leaves of a binary tree from left to right. Do two trees have the same row of leaves?
idea: A depth-first walk that always goes left before right meets the leaves in exactly this order. Collect them for both trees and compare.
eli5: Two trees can have different branches and still carry the same apples in the same order. Only the apples count.
time: O(n + m)
space: O(n + m)
brute: Search for leaves level by level and sort them by position. | O(n log n) | O(n)
spot: Only the leaves matter, not the shape | Left before right
trap: Level order gives the wrong order, because leaves can be at different depths | A node with one child is not a leaf
hint: How do you recognize a leaf? | In which order does a depth-first walk reach the leaves?
"""
def leaf_similar(a, b):
    def leaves(node, found):
        if node:
            if not node.left and not node.right:  #_ not node.left and not node.right
                found.append(node.val)  #: {node.val} has no children. It is a leaf.
            leaves(node.left, found)
            leaves(node.right, found)  #_ leaves(node.right, found)
        return found
    first = leaves(a, [])
    second = leaves(b, [])
    return first == second  #_ first == second #: The rows are {"the same" if first == second else "different"}.

# view: tree(a if first is None else b, hot=node, done=trail(node, True)), row(found if first is None else first, label='first'), row(None if first is None else found if second is None else second, label='second')
# demo: leaf_similar(tree([3, 5, 1, 6, 2]), tree([8, 6, 4, None, None, 2, 1]))
# test: leaf_similar(tree([3, 5, 1, 6, 2, 9, 8, None, None, 7, 4]), tree([3, 5, 1, 6, 7, 4, 2, None, None, None, None, None, None, 9, 8])) is True
# test: leaf_similar(tree([1, 2, 3]), tree([1, 3, 2])) is False
# test: leaf_similar(tree([1, 2]), tree([5, None, 2])) is True

"""
530. Minimum Absolute Difference in BST
level: easy
pattern: Trees
tags: binary-search-tree, depth-first-search
lessons: dfs-inorder, bst-operations
name: Compare neighbours in inorder
task: Find the smallest difference between any two values in a binary search tree.
idea: Inorder reads a search tree from small to large. In a sorted row the closest two always stand next to each other, so compare each value only with the one before.
eli5: Who in the class are closest in height? Line everybody up by height, and you only have to compare neighbours.
time: O(n)
space: O(height)
brute: Compare every pair of nodes. | O(n²) | O(n)
spot: A search tree read in order is sorted | "Closest two values"
trap: The closest value need not be the parent or a child | The first value has nothing to be compared with
hint: In which order do you have to visit the nodes to see them sorted? | In a sorted list, which pairs can be the closest?
"""
def min_difference(root):
    best, before = float("inf"), float("-inf")
    def visit(node):
        nonlocal best, before
        if not node:
            return
        visit(node.left)  #_ visit(node.left)
        best = min(best, node.val - before)  #_ node.val - before #: {f"{node.val} comes after {before}. The difference is {node.val - before}, the best so far {best}." if before > float("-inf") else f"{node.val} is the smallest value. There is nothing before it."}
        before = node.val  #_ before = node.val
        visit(node.right)
    visit(root)
    return best

# view: tree(top, hot=node, done=trail(node, True)), show(before=before if before != float('-inf') else None, best=best)
# demo: min_difference(tree([8, 3, 12, 1, 6, 10, 17]))
# test: min_difference(tree([4, 2, 6, 1, 3])) == 1
# test: min_difference(tree([1, 0, 48, None, None, 12, 49])) == 1
# test: min_difference(tree([236, 104, 701, None, 227, None, 911])) == 9

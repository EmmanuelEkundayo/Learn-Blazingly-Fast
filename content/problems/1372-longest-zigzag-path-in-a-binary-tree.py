"""
1372. Longest ZigZag Path in a Binary Tree
level: medium
pattern: Trees
tags: binary-tree, depth-first-search, dynamic-programming
lessons: dfs-preorder, tree-dp
name: Carry two lengths down
task: A zigzag way through a binary tree changes direction at every step: left, right, left and so on. It may start at any node. Find the most steps such a way can have.
idea: For every node remember how long the zigzag is if you came from the left and if you came from the right. A turn makes it one longer, going the same way again starts a new one.
eli5: Down a ski slope you only score while you keep switching sides. Two turns to the same side, and you start counting again.
time: O(n)
space: O(height)
brute: Start at every node and try both first directions. | O(n · height) | O(height)
spot: The result depends on the last direction | Ways that start anywhere and go down
trap: After two steps in the same direction you have a new way with 1 step, not 0 | Count steps, not nodes
hint: What do you need to know about the step that brought you here? | If you came with a left step, which next step makes the way longer?
"""
def longest_zigzag(root):
    best = 0
    def visit(node, left, right):
        nonlocal best
        if not node:
            return
        best = max(best, left, right)  #: {f"{node.val} was reached by a step to the {'left' if left else 'right'}. The zigzag has {left or right} step{'s' * (left + right > 1)}." if left or right else f"Start at {node.val} with 0 steps."}
        visit(node.left, right + 1, 0)  #_ right + 1, 0
        visit(node.right, 0, left + 1)  #_ 0, left + 1
    visit(root, 0, 0)
    return best  #_ best

# view: tree(top, hot=node, caps=trail(node, max(left, right))), show(best=best)
# demo: longest_zigzag(tree([1, 2, 3, None, 4, None, None, 5, 6, None, 7]))
# test: longest_zigzag(tree([1, None, 1, 1, 1, None, None, 1, 1, None, 1, None, None, None, 1])) == 3
# test: longest_zigzag(tree([1, 1, 1, None, 1, None, None, 1, 1, None, 1])) == 4
# test: longest_zigzag(tree([1])) == 0

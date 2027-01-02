"""
110. Balanced Binary Tree
level: easy
pattern: Trees
tags: tree, depth-first-search
lessons: avl-tree, dfs-postorder
task: A tree is balanced when, at every node, the depths of the two subtrees differ by at most one. Check whether that holds.
idea: Compute depths from the bottom up and let -1 mean "already out of balance". One bad spot then travels to the root without any further checks.
eli5: Every worker reports the height of their stack to the boss. If a stack leans too much, the worker just shouts "broken", and every boss above passes that on.
time: O(n)
space: O(h)
brute: Compute both depths afresh for every node. | O(n²) | O(h)
spot: A rule must hold at all nodes | You compute a value and check a condition in the same pass
trap: Checking only the root is not enough | Look for -1 before you compare depths
hint: What does a node need to know about its two subtrees? | How can one return value carry both the depth and the bad news?
"""
def is_balanced(root):
    def depth(node):
        if not node:
            return 0
        left, right = depth(node.left), depth(node.right)
        if left < 0 or right < 0 or abs(left - right) > 1:  #_ abs(left - right) > 1
            bad = node
            return -1  #: Node {node.val}: {f"depths {left} and {right} differ by more than one" if min(left, right) >= 0 else "a subtree already reported a problem"}. Report -1.
        height = 1 + max(left, right)  #: Node {node.val}: depths {left} and {right} are fine. Report {height}.
        return height
    return depth(root) >= 0  #_ >= 0

# view: tree(top, hot=node, done=trail(node, height), caps=trail(node, height), bad=trail(bad, True, 'bad'))
# demo: is_balanced(tree([1, 2, 3, 4, 5, None, None, 6, None, None, None, 7]))
# test: is_balanced(tree([3, 9, 20, None, None, 15, 7])) is True
# test: is_balanced(tree([1, 2, 2, 3, 3, None, None, 4, 4])) is False
# test: is_balanced(None) is True
# test: is_balanced(tree([1, 2, 3, 4, None, None, 5, 6, None, None, 7])) is False

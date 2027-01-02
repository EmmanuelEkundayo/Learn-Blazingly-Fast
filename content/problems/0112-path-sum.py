"""
112. Path Sum
level: easy
pattern: Trees
tags: tree, depth-first-search
lessons: dfs-preorder
task: Is there a way from the root of a binary tree down to a leaf whose values add up to a target?
idea: Subtract each value on the way down. The question at a child is the same as at the root, only with a smaller target, and at a leaf the rest must be exactly zero.
eli5: You have 22 coins and every room costs something to enter. Is there a dead end where you arrive with exactly nothing left?
time: O(n)
space: O(h)
brute: List all ways from the root to a leaf and add each one up. | O(n · h) | O(h)
spot: A condition on complete ways from the root to a leaf | The remaining task has the same form
trap: The path must end at a leaf; a node with one child is not one | The empty tree has no path, even for target 0
hint: After taking the root, what must the rest of the path add up to? | How do you recognise a leaf?
"""
def has_path_sum(root, target):
    if not root:
        return False
    rest = target - root.val  #_ target - root.val #: Node {root.val} uses up part of {target}. {rest} is left.
    if not root.left and not root.right:  #_ not root.left and not root.right
        leaf = root  #: {root.val} is a leaf. {"Nothing is left, so this path works!" if rest == 0 else f"But {rest} is left, so this path fails."}
        return rest == 0  #_ rest == 0
    return has_path_sum(root.left, rest) or has_path_sum(root.right, rest)

# view: tree(top, hot=root, done=root if leaf and rest == 0 else None, caps=trail(root, rest), bad=[n for n in trail(leaf, rest, 'leaf') if trail(leaf, rest, 'leaf')[n] != 0])
# demo: has_path_sum(tree([5, 4, 8, 11, None, 13, 4, 7, 2]), 22)
# test: has_path_sum(tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1]), 22) is True
# test: has_path_sum(tree([1, 2, 3]), 5) is False
# test: has_path_sum(None, 0) is False
# test: has_path_sum(tree([1, 2]), 1) is False

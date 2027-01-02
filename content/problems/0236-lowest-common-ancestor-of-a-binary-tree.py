"""
236. Lowest Common Ancestor of a Binary Tree
level: medium
pattern: Trees
tags: tree, depth-first-search
lessons: lowest-common-ancestor, dfs-postorder
task: In any binary tree, find the deepest node that has both of two given nodes below it. A node counts as below itself.
idea: Let every subtree report what it found: one of the two nodes, the answer, or nothing. A node that gets a report from both sides is the meeting point.
eli5: Two lost kids are somewhere in a building. Each floor manager reports upward "I have one". The first manager who hears it from both wings is the lowest one in charge of both.
time: O(n)
space: O(h)
brute: Store the path from the root to each node and compare the paths. | O(n) | O(n)
spot: There is no order to guide you, so information must come from below | A node decides after hearing from both children
trap: Compare nodes, not values | If p lies above q, returning p right away is correct, because q need not be searched
hint: What should a subtree tell its parent? | What does it mean when both children report something?
"""
def lca(root, p, q):
    if not root or root is p or root is q:  #_ root is p or root is q
        return root
    left = lca(root.left, p, q)
    right = lca(root.right, p, q)
    if left and right:  #_ left and right
        return root  #: Node {root.val} hears of {left.val} from the left and {right.val} from the right. It is the meeting point.
    heard = root  #: Node {root.val} hears {"of " + str((left or right).val) + " from one side and passes it on" if left or right else "nothing from either side and reports nothing"}.
    return left or right  #_ left or right

# view: tree(top, hot=root, seen=[p, q], dim=[n for n, v in trail(heard, bool(left or right)).items() if not v], caps={p: 'p', q: 'q'})
# demo: t = tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
# demo: lca(t, find(t, 6), find(t, 4)).val
# test: a = tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4]); lca(a, find(a, 5), find(a, 1)).val == 3
# test: a = tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4]); lca(a, find(a, 5), find(a, 4)).val == 5
# test: a = tree([1, 2]); lca(a, find(a, 1), find(a, 2)).val == 1

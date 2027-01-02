"""
100. Same Tree
level: easy
pattern: Trees
tags: tree, depth-first-search
lessons: dfs-preorder
task: Decide whether two binary trees have the same shape and the same values.
idea: Two trees are equal when their roots match, their left subtrees are equal and their right subtrees are equal. Walk through both at the same time.
eli5: Two people follow the same directions through two houses and compare over the phone what they see in every room.
time: O(n)
space: O(h)
brute: Write both trees as lists, including empty places, and compare those. | O(n) | O(n)
spot: Two structures are walked in step | The definition of equality is itself recursive
trap: Two empty places are equal, one empty place is a difference: test both first | Without marks for empty places, different shapes can give the same list of values
hint: What must be true at the two roots? | Which two smaller questions are left after that?
"""
def same_tree(p, q):
    if not p and not q:
        return True
    if not p or not q or p.val != q.val:  #_ p.val != q.val
        return False  #: {f"{p.val} against {q.val}" if p and q else "One tree has a node here and the other does not"}: a difference, so the trees are not the same.
    here = (p, q)  #: Both have {p.val} here. Go on with the left subtrees, then the right ones.
    return same_tree(p.left, q.left) and same_tree(p.right, q.right)  #_ same_tree(p.right, q.right)

# view: tree(top, hot=p, done=[a for a, _ in trail(here)]), row(levels(list(trail(p, q, 'q').values())[0]), label='second', hot=[i for i, v in enumerate(levels(list(trail(p, q, 'q').values())[0])) if q and v == q.val])
# demo: same_tree(tree([1, 2, 3, 4, 5]), tree([1, 2, 3, 4, 6]))
# test: same_tree(tree([1, 2, 3]), tree([1, 2, 3])) is True
# test: same_tree(tree([1, 2]), tree([1, None, 2])) is False
# test: same_tree(tree([1, 2, 1]), tree([1, 1, 2])) is False
# test: same_tree(None, None) is True

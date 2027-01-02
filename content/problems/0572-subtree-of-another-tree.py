"""
572. Subtree of Another Tree
level: easy
pattern: Trees
tags: tree, depth-first-search
lessons: dfs-preorder, string-hashing
task: Decide whether a small tree appears inside a larger one: some node of the large tree, with everything below it, must equal the small tree exactly.
idea: You already know how to test two trees for equality. Run that test at every node of the large tree until one of them passes.
eli5: You hold a picture of a branch and walk around a tree. At every fork you stop and compare the whole branch with the picture.
time: O(m · n)
space: O(h)
brute: This is the direct way. Comparing hashes of subtrees brings it down to O(m + n). | O(m · n) | O(h)
spot: A pattern must be found somewhere in a structure | A smaller problem you already solved is a building block
trap: The match has to reach down to the leaves; extra nodes below mean no match | An empty tree is a subtree of every tree
hint: How do you check whether two whole trees are equal? | At which nodes of the large tree could the small one begin?
"""
def is_subtree(root, sub):
    def same(a, b):
        if not a or not b:
            return a is b  #_ a is b
        return a.val == b.val and same(a.left, b.left) and same(a.right, b.right)
    if not root:
        return False
    if same(root, sub):  #_ same(root, sub)
        return True  #: At {root.val} everything matches, down to the leaves. Found.
    tried = root  #: The tree below {root.val} is not the same. Try its left and right child.
    return is_subtree(root.left, sub) or is_subtree(root.right, sub)  #_ is_subtree(root.right, sub)

# view: tree(top, hot=root, dim=trail(tried)), row(levels(sub), label='looking for')
# demo: is_subtree(tree([3, 4, 5, 1, 2, 2, 8]), tree([5, 2, 8]))
# test: is_subtree(tree([3, 4, 5, 1, 2]), tree([4, 1, 2])) is True
# test: is_subtree(tree([3, 4, 5, 1, 2, None, None, None, None, 0]), tree([4, 1, 2])) is False
# test: is_subtree(tree([1, 1]), tree([1])) is True

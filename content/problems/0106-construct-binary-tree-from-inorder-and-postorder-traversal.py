"""
106. Construct Binary Tree from Inorder and Postorder Traversal
level: medium
pattern: Trees
tags: binary-tree, recursion, divide-and-conquer
lessons: dfs-postorder, dfs-inorder
name: The last one is the root
task: You get a binary tree's values in inorder (left, node, right) and in postorder (left, right, node). All are different. Rebuild the tree.
idea: The last value in postorder is the root. Find it in inorder, and you know what is on its left and right. Read postorder from the back: after the root comes the right side.
eli5: The boss always signs a letter last. So read the signatures from the bottom up, and the seating plan tells you who sits on which side.
time: O(n)
space: O(n)
brute: Search for the root in inorder every time and copy the parts. | O(n²) | O(n²)
spot: Two orders of the same tree | One list tells you the root, the other splits the rest
trap: Build the right side first, because postorder is read backwards | Look up positions in a dictionary instead of searching
hint: Where does the root stand in postorder? | And which value comes just before it: one from the left or from the right side?
"""
def build_tree(inorder, postorder):
    place = {v: i for i, v in enumerate(inorder)}
    def build(low, high):
        if low > high:
            return None
        root = TreeNode(postorder.pop())  #_ postorder.pop()
        mid = place[root.val]  #: The last value left in postorder was {root.val}. In inorder, {inorder[low:mid] or "nothing"} is to its left and {inorder[mid + 1:high + 1] or "nothing"} to its right.
        root.right = build(mid + 1, high)  #_ mid + 1, high
        root.left = build(low, mid - 1)  #_ low, mid - 1
        return root
    return build(0, len(inorder) - 1)

# view: row(postorder), row(inorder, low=low, mid=mid, high=high), splits(trail((low, high), mid), inorder, hot=mid)
# demo: build_tree([9, 3, 15, 20, 7], [9, 15, 7, 20, 3])
# test: levels(build_tree([9, 3, 15, 20, 7], [9, 15, 7, 20, 3])) == [3, 9, 20, None, None, 15, 7]
# test: levels(build_tree([-1], [-1])) == [-1]
# test: levels(build_tree([1, 2, 3], [1, 2, 3])) == [3, 2, None, 1]

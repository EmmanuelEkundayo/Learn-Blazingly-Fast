"""
105. Construct Binary Tree from Preorder and Inorder Traversal
level: medium
pattern: Trees
tags: tree, hash-table, divide-and-conquer
lessons: dfs-preorder, dfs-inorder
task: You know the order in which two walks visit a tree: preorder (node, left, right) and inorder (left, node, right). All values are different. Rebuild the tree.
idea: The first value in preorder is the root. Its place in inorder splits the other values into left and right subtree, and the same rule builds each of those.
eli5: One list tells you who the boss is, the other who sits left and right of the boss. Split the room there and repeat in each half.
time: O(n)
space: O(n)
brute: Search the root in the inorder list each time and copy slices. | O(n²) | O(n²)
spot: Two orders together determine a structure | The first element splits the rest into two independent parts
trap: Build the left subtree first, because preorder lists it first | Store the positions of inorder in a dictionary to avoid searching
hint: Which value of preorder do you recognise immediately? | How do you find out which values belong to the left subtree?
"""
def build_tree(preorder, inorder):
    place = {v: i for i, v in enumerate(inorder)}
    todo = iter(preorder)
    def build(low, high):
        if low > high:
            return None
        root = TreeNode(next(todo))  #_ next(todo)
        mid = place[root.val]  #: The next value in preorder is {root.val}. In inorder, {inorder[low:mid] or "nothing"} is to its left and {inorder[mid + 1:high + 1] or "nothing"} to its right.
        root.left = build(low, mid - 1)  #_ low, mid - 1
        root.right = build(mid + 1, high)
        return root
    return build(0, len(inorder) - 1)

# view: row(preorder, hot=preorder.index(inorder[mid]) if mid is not None else None, done=[preorder.index(inorder[m]) for m in trail((low, high), mid).values()]), row(inorder, low=low, mid=mid, high=high), splits(trail((low, high), mid), inorder, hot=mid)
# demo: build_tree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7])
# test: levels(build_tree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7])) == [3, 9, 20, None, None, 15, 7]
# test: levels(build_tree([-1], [-1])) == [-1]
# test: levels(build_tree([1, 2, 3], [3, 2, 1])) == [1, 2, None, 3]

"""
1448. Count Good Nodes in Binary Tree
level: medium
pattern: Trees
tags: tree, depth-first-search
lessons: dfs-preorder
task: A node is good if no node on the way from the root to it has a larger value. Count the good nodes of a binary tree.
idea: All a node needs to know about the way above it is one number: the largest value so far. Pass that down.
eli5: Climbing down a family tree, each person asks: has any ancestor been taller than me? It is enough to carry the height of the tallest one along.
time: O(n)
space: O(h)
brute: Store the whole path to each node and search it for larger values. | O(n · h) | O(h)
spot: A condition depends on the ancestors of a node | One summary of the path is enough
trap: Equal values are still good, so compare with >= | Pass the new maximum to the children, not the old one
hint: What do you need to know about the way from the root to decide whether a node is good? | How does that change when you step to a child?
"""
def good_nodes(root):
    def visit(node, high):
        if not node:
            return 0
        good = node.val >= high  #_ node.val >= high #: The largest value above {node.val} is {high if high > float("-inf") else "nothing yet"}. {"Nobody is larger, so it is good." if good else "That is larger, so it is not good."}
        high = max(high, node.val)  #_ max(high, node.val)
        return good + visit(node.left, high) + visit(node.right, high)
    return visit(root, float("-inf"))

# view: tree(top, hot=node, done=[n for n, g in trail(node, good).items() if g], dim=[n for n, g in trail(node, good).items() if not g]), show(good=sum(trail(node, good).values()))
# demo: good_nodes(tree([3, 1, 4, 3, None, 1, 5]))
# test: good_nodes(tree([3, 1, 4, 3, None, 1, 5])) == 4
# test: good_nodes(tree([3, 3, None, 4, 2])) == 3
# test: good_nodes(tree([1])) == 1

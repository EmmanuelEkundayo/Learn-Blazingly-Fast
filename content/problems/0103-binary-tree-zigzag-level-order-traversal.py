"""
103. Binary Tree Zigzag Level Order Traversal
level: medium
pattern: Trees
tags: binary-tree, breadth-first-search
lessons: bfs-tree, deque
name: Level by level, flip every second one
task: Return the values of a binary tree level by level: the first level from left to right, the second from right to left, and so on in turn.
idea: Walk through the tree level by level as usual. Only the order in which you write down a level changes, and the number of levels you already have tells you which way.
eli5: Mowing a lawn: one lane up, the next one down. The lawn is the same, only the direction changes.
time: O(n)
space: O(n)
brute: Collect all levels first and reverse every second one afterwards. | O(n) | O(n)
spot: Level order with a twist | The direction alternates
trap: Reverse what you write down, not the order in which you visit the children | An empty tree has no levels
hint: First solve it without the zigzag. | How can you tell from the result so far whether this level has to be flipped?
"""
def zigzag_level_order(root):
    out, level = [], [root] if root else []  #_ [root] if root else []
    while level:
        vals = [n.val for n in level]
        out.append(vals[::-1] if len(out) % 2 else vals)  #_ len(out) % 2 #: Level {len(out)} is read from {"right to left" if len(out) % 2 == 0 else "left to right"}: {out[-1]}.
        level = [kid for n in level for kid in (n.left, n.right) if kid]  #: {f"Collect their children from left to right: {[n.val for n in level]}." if level else "There are no more children."}
    return out

# view: tree(top, hot=level, done=[n for n in nodes(top) if n not in level and trail(n, n in level or None)]), row(out)
# demo: zigzag_level_order(tree([3, 9, 20, 4, None, 15, 7]))
# test: zigzag_level_order(tree([3, 9, 20, None, None, 15, 7])) == [[3], [20, 9], [15, 7]]
# test: zigzag_level_order(None) == []
# test: zigzag_level_order(tree([1, 2, 3, 4, None, None, 5])) == [[1], [3, 2], [4, 5]]

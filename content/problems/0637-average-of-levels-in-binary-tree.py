"""
637. Average of Levels in Binary Tree
level: easy
pattern: Trees
tags: binary-tree, breadth-first-search
lessons: bfs-tree
name: Level by level
task: Return the average of the values on every level of a binary tree.
idea: Keep the nodes of one level in a list. Work out their average, then replace the list by all their children.
eli5: Ask floor by floor how old the people are, work out the average for that floor, and take the stairs to the next.
time: O(n)
space: O(width of the tree)
brute: For every level, search the whole tree for its nodes. | O(n · height) | O(height)
spot: One result per level | Nodes with the same distance from the root
trap: Divide by the number of nodes, not by how many could fit | Finish a level before you touch its children
hint: How do you get from all nodes of one level to all nodes of the next? | You only ever need one level at a time.
"""
def average_of_levels(root):
    out, level = [], [root]
    while level:
        out.append(sum(n.val for n in level) / len(level))  #_ len(level) #: {" + ".join(str(n.val) for n in level)} divided by {len(level)} is {out[-1]:g}.
        level = [kid for n in level for kid in (n.left, n.right) if kid]  #_ (n.left, n.right) #: {f"Their children are the next level: {[n.val for n in level]}." if level else "None of them has children."}
    return out

# view: tree(top, hot=level, done=[n for n in nodes(top) if n not in level and trail(n, n in level or None)]), row(out)
# demo: average_of_levels(tree([3, 9, 20, None, None, 15, 7]))
# test: average_of_levels(tree([3, 9, 20, None, None, 15, 7])) == [3, 14.5, 11]
# test: average_of_levels(tree([3, 9, 20, 15, 7])) == [3, 14.5, 11]
# test: average_of_levels(tree([5])) == [5]

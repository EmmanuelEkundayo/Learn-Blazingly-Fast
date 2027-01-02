"""
117. Populating Next Right Pointers in Each Node II
level: medium
pattern: Trees
tags: binary-tree, linked-list, breadth-first-search
lessons: bfs-tree
name: Walk along the finished level
task: Every node of a binary tree gets one more pointer, next. Let it point to the node to its right on the same level, or to nothing if there is none. The tree may have gaps.
idea: Once a level is linked, it is a linked list, so you can walk along it without a queue. While walking, link the children below.
eli5: Each row in a theatre holds hands. The row behind is arranged by people in the row in front, who pass along and join the hands of those behind them.
time: O(n)
space: O(1)
brute: Go level by level with a queue. | O(n) | O(n)
spot: Work level by level without a queue | The level above already knows the order
trap: The next child may belong to a node much further right | Use an extra node in front, so the first child isn't a special case
hint: If a level is already linked, how do you visit its nodes in order? | Keep the last linked child, and hang the next one behind it.
"""
def connect(root):
    level = root
    while level:
        front = tail = TreeNode()
        while level:
            for child in (level.left, level.right):  #_ level.left, level.right
                if child:
                    tail.next = child  #_ tail.next = child #: {f"{child.val} is the first node of the next level." if tail is front else f"{tail.val} now points to {child.val}."}
                    tail = child  #_ tail = child
            level = level.next
        level = front.next  #: {f"Go down one level and start with {level.val}." if level else "There is no further level."}
    return root

# setup: TreeNode.next = None
# view: tree(top, hot=child, seen=level), row(sorted(f'{a.val} → {a.next.val}' for a in nodes(top) if a.next), label='next')
# demo: connect(tree([1, 2, 3, 4, 5, None, 7]))
# test: t = connect(tree([1, 2, 3, 4, 5, None, 7])); [find(t, v).next.val for v in (2, 4, 5)] == [3, 5, 7]
# test: t = connect(tree([1, 2, 3, 4, None, None, 5, 6, None, None, 7])); [find(t, 4).next.val, find(t, 6).next.val, find(t, 7).next] == [5, 7, None]
# test: connect(None) is None
# test: connect(tree([1])).next is None

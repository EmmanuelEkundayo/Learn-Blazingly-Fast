"""
1161. Maximum Level Sum of a Binary Tree
level: medium
pattern: Trees
tags: binary-tree, breadth-first-search
lessons: bfs-tree
name: Level by level
task: The root is on level 1, its children on level 2, and so on. Return the level whose values have the largest sum. If there is a tie, take the smallest level.
idea: Walk through the tree level by level, add up each one, and remember the best level and its sum.
eli5: Each floor of a house collects money. Go from floor to floor, count, and remember which floor had the most so far.
time: O(n)
space: O(width of the tree)
brute: For every level, search the whole tree for its nodes. | O(n · height) | O(height)
spot: One number per level | Compare the levels with each other
trap: Sums can be negative, so don't start with 0 as the best | Only a larger sum replaces the best, not an equal one
hint: How do you get all nodes of the next level? | What do you have to remember besides the largest sum?
"""
def max_level_sum(root):
    best, answer = float("-inf"), 0  #_ float("-inf")
    level, depth = [root], 1
    while level:
        total = sum(n.val for n in level)
        if total > best:  #_ total > best
            best, answer = total, depth  #_ total, depth #: Level {depth} adds up to {total}. That is the largest sum so far.
        else:
            pass  #: Level {depth} adds up to {total}. Level {answer} with {best} stays ahead.
        level, depth = [kid for n in level for kid in (n.left, n.right) if kid], depth + 1
    return answer

# view: tree(top, hot=level), show(total=total, best=best, answer=answer)
# demo: max_level_sum(tree([1, 7, 0, 7, -8, None, None, 3, 2, None, 4]))
# test: max_level_sum(tree([1, 7, 0, 7, -8])) == 2
# test: max_level_sum(tree([989, None, 10250, 98693, -89388, None, None, None, -32127])) == 2
# test: max_level_sum(tree([-5, -6, -7])) == 1

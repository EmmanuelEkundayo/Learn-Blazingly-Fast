"""
437. Path Sum III
level: medium
pattern: Trees
tags: binary-tree, prefix-sum, hash-table, depth-first-search
lessons: prefix-sum, dfs-preorder
name: Prefix sums on the way down
task: Count the ways in a binary tree whose values add up to a target. A way goes only downwards, but it may start and end at any node.
idea: Keep the sum from the root to the current node, and count all such sums above it. If one of them is smaller by exactly the target, the nodes in between are a way.
eli5: Walking down, you write the total on every step. Two steps whose totals differ by 8 have exactly 8 in between them.
time: O(n)
space: O(height)
brute: Start at every node and follow all ways down. | O(n²) | O(height)
spot: Sums of connected parts that start anywhere | The same trick as "Subarray Sum Equals K", on every way down
trap: Take your sum out of the dictionary when you leave a node | The dictionary starts with a 0, for ways that begin at the root
hint: How do you solve this for a simple list? | What has to be undone when the walk goes back up?
"""
def path_sum(root, target):
    seen, count = {0: 1}, 0  #_ {0: 1}
    def visit(node, total):
        nonlocal count
        if not node:
            return
        total += node.val
        count += seen.get(total - target, 0)  #_ total - target #: From the root to {node.val} the sum is {total}. Is there a {total} - {target} = {total - target} above? {"Yes, so a way ends here" if seen.get(total - target) else "No"}.
        seen[total] = seen.get(total, 0) + 1
        visit(node.left, total)
        visit(node.right, total)
        seen[total] -= 1  #_ seen[total] -= 1 #: Everything below {node.val} is done. Take its sum {total} out again.
    visit(root, 0)
    return count

# view: tree(top, hot=node, caps=trail(node, total)), bag({k: v for k, v in seen.items() if v}, label='sums', hot=total - target), show(target=target, count=count)
# demo: path_sum(tree([10, 5, -3, 3, 2, None, 11]), 8)
# test: path_sum(tree([10, 5, -3, 3, 2, None, 11, 3, -2, None, 1]), 8) == 3
# test: path_sum(tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, 5, 1]), 22) == 3
# test: path_sum(None, 0) == 0
# test: path_sum(tree([0, 0, 0]), 0) == 5

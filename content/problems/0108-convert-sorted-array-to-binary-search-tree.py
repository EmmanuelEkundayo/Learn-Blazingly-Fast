"""
108. Convert Sorted Array to Binary Search Tree
level: easy
pattern: Trees
tags: tree, binary-search-tree, divide-and-conquer
lessons: bst-operations, avl-tree, binary-search
task: Build a balanced binary search tree from a sorted list, so that it is as flat as possible.
idea: Take the middle number as root: equally many numbers are left for both sides. Build both halves the same way.
eli5: To hang a mobile that stays level, always pick the middle item for the hook and hang half of the rest on each side.
time: O(n)
space: O(log n) besides the tree
brute: Insert the numbers one by one, which turns the tree into a long chain. | O(n²) | O(n)
spot: Sorted data and a balanced result | Splitting in the middle gives two smaller copies of the task
trap: Pass positions instead of copying slices | Left takes up to mid - 1, right starts at mid + 1
hint: Which number should be the root so that both sides get equally many? | What is left to do for the two halves?
"""
def sorted_to_bst(nums):
    def build(low, high):
        if low > high:
            return None
        mid = (low + high) // 2  #_ (low + high) // 2
        node = TreeNode(nums[mid])  #: The middle of {nums[low:high + 1]} is {nums[mid]}. It becomes the root of this part.
        node.left = build(low, mid - 1)  #_ low, mid - 1
        node.right = build(mid + 1, high)
        return node
    return build(0, len(nums) - 1)

# view: row(nums, low=low, mid=mid, high=high, done=trail((low, high), mid).values()), splits(trail((low, high), mid), nums, hot=mid)
# demo: sorted_to_bst([-10, -3, 0, 5, 9, 12, 20])
# test: levels(sorted_to_bst([1, 2, 3])) == [2, 1, 3]
# test: levels(sorted_to_bst([-10, -3, 0, 5, 9])) == [0, -10, 5, None, -3, None, 9]
# test: sorted_to_bst([]) is None

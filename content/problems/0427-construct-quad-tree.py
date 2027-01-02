"""
427. Construct Quad Tree
level: medium
pattern: Trees
tags: matrix, divide-and-conquer, recursion
lessons: cdq-divide-conquer
name: Split into quarters, merge equal ones
task: A square picture consists of 0s and 1s, and its side is a power of two. Store it as a tree: an area of one colour is a single leaf, any other area has four children, one per quarter.
idea: Build the four quarters first. If all four are leaves of the same colour, one leaf is enough. Otherwise they become the children of a new node.
eli5: Four people each paint a quarter of a poster. If all of them say "mine is all blue", you write down just one word: blue.
time: O(n²) for a picture with side n
space: O(log n) for the recursion
brute: Check for every area whether all its cells are equal, then split. | O(n² log n) | O(log n)
spot: A square that is cut in four again and again | Equal parts can be joined
trap: Four leaves of different colours must not be joined | Mind the corners: top right starts half a side further right
hint: What does an area of a single cell look like? | If you know the trees of all four quarters, how do you get the tree of the whole area?
"""
def construct(grid):
    def build(r, c, n):
        if n == 1:
            return Node(grid[r][c], True)
        h = n // 2
        parts = [build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h)]  #_ build(r, c + h, h)
        same = all(p.is_leaf for p in parts) and len({p.val for p in parts}) == 1  #_ len({p.val for p in parts}) == 1
        if same:
            return Node(parts[0].val, True)  #_ Node(parts[0].val, True) #: The four quarters of this area are all {parts[0].val}. One leaf is enough.
        return Node(1, False, *parts)  #: The quarters of this area differ. It becomes a node with four children.
    return build(0, 0, len(grid))

# setup: class Node:
# setup:     def __init__(self, val, is_leaf, top_left=None, top_right=None, bottom_left=None, bottom_right=None):
# setup:         self.val, self.is_leaf = val, is_leaf
# setup:         self.top_left, self.top_right, self.bottom_left, self.bottom_right = top_left, top_right, bottom_left, bottom_right
# view: grid(grid, hot=[(y, x) for y in range(r, r + n) for x in range(c, c + n)], done=[(y, x) for (r, c, n), ok in trail((r, c, n), same).items() if ok for y in range(r, r + n) for x in range(c, c + n)])
# demo: f = lambda q: q.val if q.is_leaf else [f(q.top_left), f(q.top_right), f(q.bottom_left), f(q.bottom_right)]
# demo: f(construct([[1, 1, 0, 0], [1, 1, 0, 0], [0, 1, 1, 1], [1, 1, 1, 1]]))
# test: f = lambda q: q.val if q.is_leaf else [f(q.top_left), f(q.top_right), f(q.bottom_left), f(q.bottom_right)]; f(construct([[0, 1], [1, 0]])) == [0, 1, 1, 0]
# test: f = lambda q: q.val if q.is_leaf else [f(q.top_left), f(q.top_right), f(q.bottom_left), f(q.bottom_right)]; f(construct([[1, 1, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]])) == [1, 0, 1, [1, 0, 1, 1]]
# test: construct([[1, 1], [1, 1]]).is_leaf is True

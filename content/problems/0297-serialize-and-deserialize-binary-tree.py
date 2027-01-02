"""
297. Serialize and Deserialize Binary Tree
level: hard
pattern: Trees
tags: tree, design, depth-first-search
lessons: dfs-preorder, bfs-tree
task: Turn a binary tree into a single string and turn such a string back into the same tree. You may choose the format.
idea: Write the tree in preorder and write a mark for every missing child. The marks say where each branch ends, so reading it in the same order rebuilds the tree without guessing.
eli5: Describe a Lego house over the phone: name each brick, and say "nothing here" for every empty spot. The listener can build along as you speak.
time: O(n)
space: O(n)
brute: Store both the preorder and the inorder list, which fails when values repeat. | O(n) | O(n)
spot: A structure has to be stored or sent as text | Writer and reader can follow the same order
trap: Without marks for missing children different trees give the same string | Read the values from one shared iterator; do not restart for each subtree
hint: Why are the values in preorder alone not enough? | If the writer visits node, left, right, in which order must the reader build?
"""
def serialize(root):
    if not root:
        return "#"  #_ "#"
    return f"{root.val},{serialize(root.left)},{serialize(root.right)}"

def deserialize(text):
    parts = text.split(",")
    items = iter(enumerate(parts))
    def build():
        i, part = next(items)
        if part == "#":
            return None  #: Read #: there is no node here, so go back up.
        node = TreeNode(int(part))  #: Read {part}: make a node. Its left subtree comes next in the text, then its right one.
        node.left = build()
        node.right = build()  #_ build()
        return node
    return build()

# view: tree(top, done=[n for n in nodes(top) if str(n.val) in parts[:i + 1]]), row(parts, i=i, dim=range(i or 0), label='text')
# demo: deserialize(serialize(tree([1, 2, 3, None, None, 4, 5])))
# test: levels(deserialize(serialize(tree([1, 2, 3, None, None, 4, 5])))) == [1, 2, 3, None, None, 4, 5]
# test: deserialize(serialize(None)) is None
# test: levels(deserialize(serialize(tree([-7, None, -7, None, 1])))) == [-7, None, -7, None, 1]

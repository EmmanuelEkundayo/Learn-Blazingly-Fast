"""
129. Sum Root to Leaf Numbers
level: medium
pattern: Trees
tags: binary-tree, depth-first-search
lessons: dfs-preorder
name: Carry the number down
task: Every node holds a digit. Each way from the root to a leaf spells a number. Return the sum of all these numbers.
idea: Take the number you have so far along on the way down. Each node multiplies it by ten and adds its own digit.
eli5: You walk down a staircase and write a digit on every step. Going down one more step puts one more digit at the end of your number.
time: O(n)
space: O(height)
brute: Collect every path as a text, turn them into numbers and add them. | O(n · height) | O(n · height)
spot: Something grows along the way from the root to a leaf | Only leaves count
trap: A node with one child is not a leaf | An empty side adds 0
hint: You have read 4 and then 9. How do you turn that into 49? | What does a leaf return, and what does any other node return?
"""
def sum_numbers(node, number=0):
    if not node:
        return 0
    number = number * 10 + node.val  #_ number * 10 + node.val
    if not node.left and not node.right:  #_ not node.left and not node.right
        return number  #: {node.val} is a leaf. This way spells {number}.
    total = None  #: At {node.val}, the number so far is {number}.
    total = sum_numbers(node.left, number) + sum_numbers(node.right, number)  #_ sum_numbers(node.left, number) + sum_numbers(node.right, number) #: Below {node.val}, all numbers together make {total}.
    return total

# view: tree(top, hot=node, caps=trail(node, number), done=[n for n in trail(node, number) if total is not None and n in nodes(node) or not n.left and not n.right])
# demo: sum_numbers(tree([4, 9, 0, 5, 1]))
# test: sum_numbers(tree([1, 2, 3])) == 25
# test: sum_numbers(tree([4, 9, 0, 5, 1])) == 1026
# test: sum_numbers(tree([0, 1])) == 1
# test: sum_numbers(tree([7])) == 7

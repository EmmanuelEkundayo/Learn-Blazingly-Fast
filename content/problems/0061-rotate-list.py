"""
61. Rotate List
level: medium
pattern: Linked List
tags: linked-list, two-pointers
lessons: fast-slow-pointers
name: Close the circle, cut it elsewhere
task: Move every node of a linked list k places to the right. Nodes that fall off the end come back at the front.
idea: Tie the end to the head and you have a circle. Rotating only changes where the circle is cut.
eli5: Close a necklace, then open it three beads earlier. No bead has moved, but the necklace begins somewhere else.
time: O(n)
space: O(1)
brute: Move the last node to the front, k times. | O(n · k) | O(1)
spot: A list treated as a circle | Only the start and the end change
trap: k may be much larger than the list, so use the remainder | The new last node must point to nothing
hint: How many links really change? | If the list is a circle of 5 and k is 2, after which node do you cut?
"""
def rotate_right(head, k):
    if not head:
        return None
    tail, size = head, 1
    while tail.next:
        tail, size = tail.next, size + 1
    tail.next = head  #_ tail.next = head #: The list has {size} nodes. Tie its end {tail.val} to the head {head.val}.
    last = head
    for _ in range(size - k % size - 1):  #_ size - k % size - 1
        last = last.next  #: Walk to the new last node: {last.val}.
    head, last.next = last.next, None  #_ last.next, None #: Cut behind {last.val}. The list now begins with {head.val}.
    return head

# view: chain(head=head, last=last, tail=tail)
# demo: rotate_right(linked([1, 2, 3, 4, 5]), 2)
# test: values(rotate_right(linked([1, 2, 3, 4, 5]), 2)) == [4, 5, 1, 2, 3]
# test: values(rotate_right(linked([0, 1, 2]), 4)) == [2, 0, 1]
# test: values(rotate_right(linked([1]), 99)) == [1]
# test: rotate_right(None, 1) is None

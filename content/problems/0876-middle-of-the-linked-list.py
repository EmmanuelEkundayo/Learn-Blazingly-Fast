"""
876. Middle of the Linked List
level: easy
pattern: Linked List
tags: linked-list, two-pointers
lessons: fast-slow-pointers
name: Fast and slow pointers
task: Return the middle node of a linked list. If there are two middle nodes, return the second.
idea: When a pointer that moves two steps at a time reaches the end, one that moves a single step has come exactly half the way.
eli5: Two friends walk down a street, one twice as fast. When the fast one reaches the end, the other one is standing in the middle.
time: O(n)
space: O(1)
brute: Count the nodes, then walk half of them. | O(n), two passes | O(1)
spot: You need a position relative to an unknown length | The list can only be read forward
trap: To get the first of two middles, stop when fast.next.next is missing | Check fast before fast.next
hint: How far has the slow pointer come when the fast one is at the end? | What do you have to check before a jump of two?
"""
def middle_node(head):
    slow = fast = head  #: Both start at the head.
    while fast and fast.next:  #_ fast and fast.next
        slow = slow.next  #_ slow.next
        fast = fast.next.next  #: slow is at {slow.val}, fast is {f"at {fast.val}" if fast else "past the end"}.
    return slow  #: fast cannot go on, so slow is in the middle: {slow.val}.

# view: chain(slow=slow, fast=fast)
# demo: middle_node(linked([1, 2, 3, 4, 5, 6]))
# test: middle_node(linked([1, 2, 3, 4, 5])).val == 3
# test: middle_node(linked([1, 2, 3, 4, 5, 6])).val == 4
# test: middle_node(linked([1])).val == 1

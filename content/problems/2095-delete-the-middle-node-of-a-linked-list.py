"""
2095. Delete the Middle Node of a Linked List
level: medium
pattern: Linked List
tags: linked-list, two-pointers
lessons: fast-slow-pointers
name: Fast and slow pointers
task: Remove the middle node of a linked list. With an even number of nodes, the second of the two middle ones has to go.
idea: One pointer makes two steps while the other makes one. When the fast one arrives, the slow one is halfway. Start it one node early, and it stops right before the middle.
eli5: Two friends walk a path, one twice as fast. When the fast one reaches the end, the slow one is in the middle.
time: O(n)
space: O(1)
brute: Count the nodes, then walk half of them. | O(n), two passes | O(1)
spot: Find the middle in one pass | To remove a node you need the one before it
trap: The slow pointer must stop before the middle, not on it | A list with one node becomes empty
hint: How can you tell where the middle is without counting first? | Where does the slow pointer have to start to stop one node earlier?
"""
def delete_middle(head):
    before = dummy = ListNode("·", head)  #_ ListNode("·", head)
    fast = head  #: fast starts at the head, and before one step in front of it.
    while fast and fast.next:
        before, fast = before.next, fast.next.next  #_ before.next, fast.next.next #: fast makes two steps{"" if fast else " and leaves the list"}, before makes one. It is at {before.val}.
    gone = before.next
    before.next = gone.next  #_ gone.next #: The node after before is the middle: {gone.val}. Skip it.
    return dummy.next

# view: chain(before=before, fast=fast, bad=gone)
# demo: delete_middle(linked([1, 3, 4, 7, 1, 2, 6]))
# test: values(delete_middle(linked([1, 3, 4, 7, 1, 2, 6]))) == [1, 3, 4, 1, 2, 6]
# test: values(delete_middle(linked([1, 2, 3, 4]))) == [1, 2, 4]
# test: values(delete_middle(linked([2, 1]))) == [2]
# test: delete_middle(linked([1])) is None

"""
19. Remove Nth Node From End of List
level: medium
pattern: Linked List
tags: linked-list, two-pointers
lessons: fast-slow-pointers, two-pointers
name: Two pointers with a gap
task: Remove the n-th node counted from the end of a linked list and return the head. Try to do it in one pass.
idea: Keep two pointers n + 1 nodes apart. When the front one falls off the end, the back one stands right before the node that has to go.
eli5: Two people hold a rope of fixed length and walk down a corridor. When the first one hits the wall, the second is exactly one rope length away from it.
time: O(n)
space: O(1)
brute: Count the nodes first, then walk to the right one. | O(n), two passes | O(1)
spot: A position is given from the end of something you can only read forward | You must change the node before the target
trap: Without a dummy node, removing the head is a special case | The gap must be n + 1 so that back stops one node early
hint: If two pointers are n nodes apart, where is the back one when the front one reaches the end? | To remove a node, which node do you need to hold?
"""
def remove_nth(head, n):
    dummy = ListNode("·", head)  #: A dummy node in front means the head can be removed like any other node.
    front = back = dummy
    for _ in range(n + 1):  #_ n + 1
        front = front.next
    back = dummy  #: front is {n + 1} nodes ahead of back.
    while front:
        front, back = front.next, back.next  #: Both move one step and keep their distance.
    gone = back.next
    back.next = back.next.next  #_ back.next.next #: front fell off the end, so back stands before the {gone.val}. Point past it.
    return dummy.next

# view: chain(front=front, back=back, bad=gone)
# demo: remove_nth(linked([1, 2, 3, 4, 5]), 2)
# test: values(remove_nth(linked([1, 2, 3, 4, 5]), 2)) == [1, 2, 3, 5]
# test: values(remove_nth(linked([1]), 1)) == []
# test: values(remove_nth(linked([1, 2]), 2)) == [2]

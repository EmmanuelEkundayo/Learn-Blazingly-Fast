"""
206. Reverse Linked List
level: easy
pattern: Linked List
tags: linked-list, pointers
lessons: reverse-linked-list, doubly-linked-list
task: Reverse a singly linked list and return its new head.
idea: Walk the list once and turn every arrow around. You only need to remember the node behind you and save the node ahead before you cut the link to it.
eli5: A line of children each hold the shoulder of the child in front. Go down the line and have each one turn around and hold the child behind instead. The last child now leads.
time: O(n)
space: O(1)
brute: Copy the values into an array and build a new list backwards. | O(n) | O(n)
spot: Links must change direction in place | The problem allows O(1) extra memory on a linked list
trap: Save cur.next before overwriting it, or the rest of the list is lost | The new head is prev, not cur, which has run off the end
hint: If you point a node backwards, what do you lose? | Keep three names: the node behind, the current one, and the saved next one.
"""
def reverse_list(head):
    prev = None
    cur = head  #: Start at the head. Nothing is behind it, so prev is empty.
    while cur:
        nxt = cur.next  #: Save the way forward before cutting it.
        cur.next = prev  #_ prev #: Turn the arrow of {cur.val} around{f" so it points at {prev.val}" if prev else ". It is the new tail, so it points at nothing"}.
        prev = cur
        cur = nxt  #_ nxt #: Step both pointers forward.
    return prev  #: cur ran off the end, so prev ({prev.val}) is the new head.

# view: chain(prev=prev, cur=cur, nxt=nxt, hot=cur, done=prev)
# demo: reverse_list(linked([1, 2, 3, 4]))
# test: values(reverse_list(linked([1, 2, 3, 4, 5]))) == [5, 4, 3, 2, 1]
# test: values(reverse_list(linked([1]))) == [1]
# test: reverse_list(None) is None

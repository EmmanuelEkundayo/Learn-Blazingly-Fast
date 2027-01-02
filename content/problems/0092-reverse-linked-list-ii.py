"""
92. Reverse Linked List II
level: medium
pattern: Linked List
slug: reverse-linked-list-ii
tags: linked-list
lessons: reverse-linked-list
name: Move to the front
task: Reverse only the part of a linked list from position left to position right, counted from 1, in one pass.
idea: Stand on the node before the part. Take the node behind the part's first node and move it to the front of the part; do that once for every step of the range.
eli5: To reverse a few books in the middle of a shelf, pull out the one right after the first and put it in front, again and again. The first one drifts to the back.
time: O(n)
space: O(1)
brute: Copy the values, reverse the slice, and write them back. | O(n) | O(n)
spot: Only a section of a list changes | The section may start at the head
trap: The node that was first stays the same variable during the whole loop | Use a dummy for left = 1
hint: Which node do you need to hold to change the beginning of the part? | After moving one node to the front, which one is next?
"""
def reverse_between(head, left, right):
    before = dummy = ListNode("·", head)
    for _ in range(left - 1):
        before = before.next
    first = before.next  #_ before.next #: The part begins at {first.val}. before stands right in front of it.
    for _ in range(right - left):  #_ right - left
        move = first.next
        first.next = move.next  #: Take out {move.val}, the node behind {first.val}.
        move.next = before.next
        before.next = move  #_ move #: Put {move.val} at the front of the part.
    return dummy.next

# view: chain(before=before, first=first, move=move)
# demo: reverse_between(linked([1, 2, 3, 4, 5]), 2, 4)
# test: values(reverse_between(linked([1, 2, 3, 4, 5]), 2, 4)) == [1, 4, 3, 2, 5]
# test: values(reverse_between(linked([5]), 1, 1)) == [5]
# test: values(reverse_between(linked([1, 2, 3]), 1, 3)) == [3, 2, 1]

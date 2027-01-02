"""
143. Reorder List
level: medium
pattern: Linked List
tags: linked-list, two-pointers
lessons: fast-slow-pointers, reverse-linked-list, merge-linked-lists
name: Split, reverse, weave
task: Rearrange a linked list so that it goes first, last, second, second to last, and so on. Move the nodes, do not copy the values.
idea: Three small problems you already know: find the middle, reverse the second half, then weave the two halves together one node at a time.
eli5: Cut a deck in the middle, turn the lower half upside down, and shuffle the two halves together card by card.
time: O(n)
space: O(1)
brute: Put the nodes in an array and pick from both ends. | O(n) | O(n)
spot: You need the end of a list that only goes forward | The task splits into known steps
trap: Cut the list after the first half, or you get a loop | Save both next nodes before rewiring
hint: If you could read the second half backwards, what would remain to do? | How do you read a linked list backwards without extra memory?
"""
def reorder(head):
    slow = fast = head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    half, slow.next = slow.next, None  #_ None #: Step 1: cut after the middle node {slow.val}.
    prev = None
    while half:
        half.next, prev, half = prev, half, half.next  #_ prev, half, half.next #: Step 2: turn around the arrow of {prev.val}.
    first, second = head, prev
    while second:
        after = first.next
        first.next = second
        first, second = second, after  #_ second, after #: Step 3: {first.val} now follows. The next one comes from the other half.
    return head

# view: chain(first=first, second=second, prev=prev if first is None else None, half=half)
# demo: reorder(linked([1, 2, 3, 4, 5]))
# test: values(reorder(linked([1, 2, 3, 4]))) == [1, 4, 2, 3]
# test: values(reorder(linked([1, 2, 3, 4, 5]))) == [1, 5, 2, 4, 3]
# test: values(reorder(linked([1]))) == [1]
# test: values(reorder(linked([1, 2]))) == [1, 2]

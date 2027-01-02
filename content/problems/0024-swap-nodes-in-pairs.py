"""
24. Swap Nodes in Pairs
level: medium
pattern: Linked List
tags: linked-list, recursion
lessons: reverse-linked-list
task: Swap every two neighbouring nodes of a linked list by moving the nodes, not their values. A single node at the end stays.
idea: For each pair three arrows change: the one into the pair, the one between the two, and the one out of it. Hold the node before the pair and do them in order.
eli5: Dancers in a row change places two by two. To stay in the row, the dancer before the pair must take the hand of the new first one.
time: O(n)
space: O(1)
brute: Swap the values instead of the nodes, which the task forbids. | O(n) | O(1)
spot: A fixed small group of nodes is rearranged | The head of the list changes
trap: Set the arrow out of the pair before you turn the one inside | The node that was first becomes the "before" of the next pair
hint: Draw A → 1 → 2 → B. Which arrows look different after the swap? | Which node do you have to hold to reach all of them?
"""
def swap_pairs(head):
    before = dummy = ListNode("·", head)
    while before.next and before.next.next:  #_ before.next.next
        one, two = before.next, before.next.next  #: The next pair is {one.val} and {two.val}.
        one.next = two.next  #_ two.next #: {one.val} will be second, so it points to what follows the pair.
        two.next = one  #: {two.val} will be first, so it points to {one.val}.
        before.next = two  #_ two #: The node before the pair points to {two.val}. The swap is complete.
        before = one
    return dummy.next

# view: chain(before=before, one=one, two=two)
# demo: swap_pairs(linked([1, 2, 3, 4]))
# test: values(swap_pairs(linked([1, 2, 3, 4]))) == [2, 1, 4, 3]
# test: values(swap_pairs(linked([1, 2, 3]))) == [2, 1, 3]
# test: swap_pairs(None) is None

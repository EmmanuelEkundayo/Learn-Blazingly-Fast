"""
25. Reverse Nodes in k-Group
level: hard
pattern: Linked List
tags: linked-list
lessons: reverse-linked-list
task: Reverse a linked list in groups of k nodes. If fewer than k nodes remain at the end, leave them as they are.
idea: Work group by group. First check that k nodes are left, reverse just those, and connect the group with what comes before and after it.
eli5: A line of children is turned around in groups of three. Each group spins on the spot, then takes the hands of its neighbours again.
time: O(n)
space: O(1)
brute: Copy the values to an array, reverse blocks there, and write them back. | O(n) | O(n)
spot: A known operation must be applied to pieces | The pieces have to be joined again
trap: After reversing, the old first node of the group is its last: it connects to the next group | Check the length before you start reversing
hint: Which two nodes outside a group need new arrows after it is reversed? | What tells you that the last group is too short?
"""
def reverse_k_group(head, k):
    before = dummy = ListNode("·", head)
    while True:
        last = before
        for _ in range(k):
            last = last.next
            if not last:
                return dummy.next  #: Fewer than {k} nodes are left. They stay as they are.
        first = before.next
        prev, node = last.next, first  #_ last.next #: The next group goes from {first.val} to {last.val}. Reverse it.
        for _ in range(k):
            node.next, prev, node = prev, node, node.next  #_ prev, node, node.next #: Turn {prev.val} around: it now points to {prev.next.val if prev.next else "nothing"}.
        before.next, before = last, first  #_ last, first #: Hook the group in: it begins with {last.val} and ends with {first.val}.

# view: chain(before=before, first=first, last=last)
# demo: reverse_k_group(linked([1, 2, 3, 4, 5]), 2)
# test: values(reverse_k_group(linked([1, 2, 3, 4, 5]), 2)) == [2, 1, 4, 3, 5]
# test: values(reverse_k_group(linked([1, 2, 3, 4, 5]), 3)) == [3, 2, 1, 4, 5]
# test: values(reverse_k_group(linked([1, 2]), 1)) == [1, 2]
# test: values(reverse_k_group(linked([1, 2, 3, 4]), 4)) == [4, 3, 2, 1]

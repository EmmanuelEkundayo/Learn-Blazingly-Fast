"""
86. Partition List
level: medium
pattern: Linked List
tags: linked-list, two-pointers
lessons: dutch-national-flag, merge-linked-lists
name: Two lists
task: Rearrange a linked list so that all values smaller than x come before the others. Within both groups, the order must stay as it was.
idea: Build two lists while you walk: one for the small values, one for the rest. At the end, hook the second behind the first.
eli5: Children line up at two doors, small ones left and tall ones right, in the order they arrive. Then the second line follows the first.
time: O(n)
space: O(1)
brute: Copy the values into two arrays and write them back. | O(n) | O(n)
spot: Split a list into two groups and keep the order | Nodes can be reused, only links change
trap: The end of the second list still points into the old list: cut it | Extra front nodes save you from empty-list cases
hint: What if you had two lists to append to? | Which link do you have to cut before you join them?
"""
def partition(head, x):
    small = first = ListNode("<")
    large = rest = ListNode("≥")
    while head:
        if head.val < x:  #_ head.val < x
            small.next = small = head  #: {head.val} is smaller than {x}. It goes to the end of the small list.
        else:
            large.next = large = head  #: {head.val} is not smaller than {x}. It goes to the end of the other list.
        head = head.next
    large.next = None  #_ large.next = None
    small.next = rest.next  #_ rest.next #: Hook the second list behind the first.
    return first.next

# view: row(trail(head, head.val, 'small').values() if head and head.val < x else trail(name='small').values(), label='small'), row(trail(head, head.val, 'rest').values() if head and head.val >= x else trail(name='rest').values(), label='rest'), chain(head=head), show(x=x)
# demo: partition(linked([1, 4, 3, 2, 5, 2]), 3)
# test: values(partition(linked([1, 4, 3, 2, 5, 2]), 3)) == [1, 2, 2, 4, 3, 5]
# test: values(partition(linked([2, 1]), 2)) == [1, 2]
# test: partition(None, 0) is None
# test: values(partition(linked([5, 6]), 1)) == [5, 6]

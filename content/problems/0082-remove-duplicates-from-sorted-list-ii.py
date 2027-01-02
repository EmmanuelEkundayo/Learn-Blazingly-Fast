"""
82. Remove Duplicates from Sorted List II
level: medium
pattern: Linked List
tags: linked-list
lessons: reverse-linked-list, two-pointers
name: Skip whole groups
task: In a sorted linked list, remove every value that appears more than once. Not even one copy of it may stay.
idea: Stand on the last node you keep. If the next value repeats, run to the end of its group and hook in what comes after it.
eli5: In a queue, twins leave together with their twin. The person before them simply takes the hand of whoever comes after the twins.
time: O(n)
space: O(1)
brute: Count every value, then build a new list from those that appear once. | O(n) | O(n)
spot: Sorted, so equal values stand together | The head itself may have to go
trap: Without an extra node in front, removing the head is a special case | Only move the kept pointer if the node really stays
hint: Which node has to change when a whole group disappears? | Put an extra node in front, so that even the head has one before it.
"""
def delete_duplicates(head):
    before = dummy = ListNode("·", head)  #_ ListNode("·", head)
    while head:
        if head.next and head.next.val == head.val:  #_ head.next.val == head.val
            while head.next and head.next.val == head.val:
                head = head.next  #: {head.val} appears again. Run on to the end of the group.
            before.next = head.next  #_ head.next #: Skip the whole group: {before.val} now points to {head.next.val if head.next else "nothing"}.
        else:
            before = head  #: {head.val} appears only once. It stays.
        head = head.next
    return dummy.next

# view: chain(before=before, head=head)
# demo: delete_duplicates(linked([1, 2, 2, 2, 3, 4, 4, 5]))
# test: values(delete_duplicates(linked([1, 2, 3, 3, 4, 4, 5]))) == [1, 2, 5]
# test: values(delete_duplicates(linked([1, 1, 1, 2, 3]))) == [2, 3]
# test: values(delete_duplicates(linked([1, 1]))) == []
# test: delete_duplicates(None) is None

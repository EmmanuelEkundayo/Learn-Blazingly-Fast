"""
21. Merge Two Sorted Lists
level: easy
pattern: Linked List
tags: linked-list
lessons: merge-linked-lists, k-way-merge
task: Two linked lists are sorted. Join them into one sorted list by rewiring their nodes.
idea: The next node of the result is always one of the two front nodes, the smaller one. A dummy node in front spares you a special case for the first one.
eli5: Two queues of people sorted by height merge into one. Look only at the first person of each queue and let the shorter one go ahead.
time: O(m + n)
space: O(1)
brute: Copy all values into an array, sort it and build a new list. | O((m + n) log(m + n)) | O(m + n)
spot: Sorted inputs have to become one sorted output | The start of a list may change, which calls for a dummy node
trap: When one list ends, attach the whole rest of the other at once | Return dummy.next, not dummy
hint: Which nodes are candidates for the next place? | What is left to do when one list is empty?
"""
def merge_lists(a, b):
    tail = dummy = ListNode("·")  #: A dummy node gives the result something to hang on to.
    while a and b:
        if a.val <= b.val:  #_ a.val <= b.val
            tail.next = a  #: {a.val} ≤ {b.val}, so the node {a.val} comes next.
            a = a.next
        else:
            tail.next = b  #: {b.val} < {a.val}, so the node {b.val} comes next.
            b = b.next
        tail = tail.next  #_ tail.next
    tail.next = a or b  #_ a or b #: One list is used up. Attach the rest of the other in one go.
    return dummy.next

# view: chain(a=a, b=b, tail=tail)
# demo: merge_lists(linked([1, 4, 6]), linked([2, 3, 7]))
# test: values(merge_lists(linked([1, 2, 4]), linked([1, 3, 4]))) == [1, 1, 2, 3, 4, 4]
# test: values(merge_lists(linked([]), linked([]))) == []
# test: values(merge_lists(linked([]), linked([0]))) == [0]
# test: values(merge_lists(linked([5]), linked([1, 2]))) == [1, 2, 5]

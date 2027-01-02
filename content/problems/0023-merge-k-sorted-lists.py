"""
23. Merge k Sorted Lists
level: hard
pattern: Linked List
tags: linked-list, heap, divide-and-conquer
lessons: k-way-merge, merge-linked-lists, heap-operations
name: Heap of front nodes
task: Merge any number of sorted linked lists into one sorted list.
idea: The next node is the smallest of the front nodes. A heap holds one front node per list and hands over the smallest in O(log k); then the follower of that node takes its place.
eli5: Several checkout lines, each sorted by ticket number. You only watch the first person in each line, call the lowest number, and the next in that line steps up.
time: O(n log k) for n nodes in k lists
space: O(k)
brute: Compare all k front nodes for every output node. | O(n · k) | O(1)
spot: Many sorted streams become one | You need the smallest of k candidates again and again
trap: Two nodes with equal values cannot be compared; put the list number in between as a tie-break | Skip empty lists at the start
hint: How many nodes can possibly be the next one? | Which structure gives you the smallest of k values quickly?
"""
from heapq import heappush, heappop

def merge_k(lists):
    fronts = []
    for k, node in enumerate(lists):
        if node:
            heappush(fronts, (node.val, k, node))
    tail = dummy = ListNode("·")  #: The heap holds the front node of every list: {sorted(v for v, *_ in fronts)}.
    while fronts:
        val, k, node = heappop(fronts)  #_ heappop(fronts)
        tail.next = tail = node  #: {val} is the smallest front node. Attach it to the result.
        if node.next:
            heappush(fronts, (node.next.val, k, node.next))  #_ node.next.val, k, node.next #: Its follower {node.next.val} takes the free place in the heap.
    return dummy.next

# view: heap(fronts, key=lambda e: e[0]), row([v for v, *_ in fronts], label='heap'), row(trail(node, node.val if tail is node else None).values(), label='result')
# demo: merge_k([linked([1, 5]), linked([2, 3]), linked([4])])
# test: values(merge_k([linked([1, 4, 5]), linked([1, 3, 4]), linked([2, 6])])) == [1, 1, 2, 3, 4, 4, 5, 6]
# test: merge_k([]) is None
# test: merge_k([None]) is None
# test: values(merge_k([linked([2]), None, linked([1])])) == [1, 2]

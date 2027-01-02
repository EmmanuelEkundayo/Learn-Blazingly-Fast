"""
148. Sort List
level: medium
pattern: Linked List
tags: linked-list, merge-sort, divide-and-conquer
lessons: merge-linked-lists, fast-slow-pointers, k-way-merge
name: Merge sort
task: Sort a linked list in O(n log n).
idea: Cut the list in the middle, sort both halves the same way, and merge them. Merging two sorted lists only ever needs to look at their first nodes.
eli5: Two friends each sort half of the cards. Then you look at their top cards and always take the smaller one.
time: O(n log n)
space: O(log n) for the recursion
brute: Insert every node into a sorted list, from the front. | O(n²) | O(1)
spot: Sort without jumping to positions | Cutting in half and merging are easy with links
trap: Cut the link between the halves, or the recursion never ends | fast starts one node ahead, so that two nodes are split into one and one
hint: Which sorting method never needs to jump to a position? | How do you find the middle with two pointers?
"""
def sort_list(head):
    if not head or not head.next:
        return head
    slow, fast = head, head.next  #_ head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    right, slow.next = slow.next, None  #_ slow.next, None #: Cut in the middle: {values(head)} and {values(right)}.
    a, b = sort_list(head), sort_list(right)
    tail = dummy = ListNode()
    while a and b:
        if b.val < a.val:  #_ b.val < a.val
            a, b = b, a
        tail.next = tail = a
        a = a.next
    tail.next = a or b  #: Merge the two sorted halves, always taking the smaller first node: {values(dummy.next)}.
    return dummy.next

# draw: def parts(node):
# draw:     out = []
# draw:     while node:
# draw:         out.append(node)
# draw:         node = node.next
# draw:     return out
# draw: bar = []
# draw: def now(head, right, dummy):
# draw:     """Every node has a bar. Merging puts the nodes of a part in their new order."""
# draw:     a, b = parts(dummy.next if dummy else head), [] if dummy else parts(right)
# draw:     bar.extend([] if bar else a + b)
# draw:     at = sorted(bar.index(n) for n in a + b)
# draw:     for i, n in zip(at, a + b):
# draw:         bar[i] = n
# draw:     return {'vals': [n.val for n in bar], 'done' if dummy else 'hot': at[:len(a)], 'seen': at[len(a):]}
# view: bars(**now(head, right, dummy))
# demo: sort_list(linked([4, 2, 7, 1, 5, 3]))
# test: values(sort_list(linked([4, 2, 1, 3]))) == [1, 2, 3, 4]
# test: values(sort_list(linked([-1, 5, 3, 4, 0]))) == [-1, 0, 3, 4, 5]
# test: sort_list(None) is None
# test: values(sort_list(linked([2, 2, 1]))) == [1, 2, 2]

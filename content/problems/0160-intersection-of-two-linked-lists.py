"""
160. Intersection of Two Linked Lists
level: easy
pattern: Linked List
tags: linked-list, two-pointers
lessons: two-pointers, fast-slow-pointers
name: Switch lists at the end
task: Two linked lists may share their last part. Return the first node they have in common, or nothing, using constant extra space.
idea: Let each pointer walk its own list and then the other one. Both cover the same total distance, so they arrive at the shared node at the same moment.
eli5: Two friends live at different distances from a meeting point. If each walks their own way and then the other's way, both have walked equally far when they meet.
time: O(m + n)
space: O(1)
brute: Put all nodes of one list in a set and walk the other. | O(m + n) | O(m)
spot: Two paths of different length end in the same place | You want to cancel out a difference in length
trap: Compare nodes, not values | Switch when the pointer is past the end, so that lists without a shared part both end at None
hint: What would help if both lists had the same length? | What is the total way of a pointer that walks first one list and then the other?
"""
def get_intersection(a, b):
    p, q = a, b  #: p starts on the first list, q on the second.
    while p is not q:
        p = p.next if p else b  #_ b
        q = q.next if q else a  #_ a #: Both take a step: p is {f"at {p.val}" if p else "past the end, so it continues on the other list"}, q is {f"at {q.val}" if q else "past the end, so it continues on the other list"}.
    return p  #: They are on the same node: {p.val if p else "none, the lists share nothing"}.

# setup: def joined(a, b, shared):
# setup:     a, b, shared = linked(a), linked(b), linked(shared)
# setup:     for head in (a, b):
# setup:         while head.next:
# setup:             head = head.next
# setup:         head.next = shared
# setup:     return a, b
# view: chain(p=p, q=q)
# demo: get_intersection(*joined([4, 1], [5, 6, 3], [8, 7]))
# test: get_intersection(*joined([4, 1], [5, 6, 1], [8, 4, 5])).val == 8
# test: get_intersection(linked([2, 6, 4]), linked([1, 5])) is None
# test: a = linked([1, 2]); get_intersection(a, a) is a

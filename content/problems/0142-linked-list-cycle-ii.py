"""
142. Linked List Cycle II
level: medium
pattern: Linked List
tags: linked-list, two-pointers
lessons: fast-slow-pointers, cycle-detection
name: Fast and slow pointers
task: If a linked list runs into a circle, return the node where the circle begins. Otherwise return nothing. Use constant extra space.
idea: Let a fast and a slow pointer meet inside the circle. The way from the head to the entrance is as long as the way from the meeting point to the entrance, so two walkers at equal speed meet exactly there.
eli5: Two people start walking at the same pace, one from the front door and one from where the runners met. They bump into each other right at the entrance of the roundabout.
time: O(n)
space: O(1)
brute: Put nodes in a set; the first repeat is the entrance. | O(n) | O(n)
spot: You need where a loop starts, not only whether there is one | Sequences like x → f(x) hide the same structure
trap: In the second phase both pointers move one step at a time | Leave early when there is no circle
hint: First find any node inside the circle. | The fast pointer walked twice as far as the slow one. What does that say about the distance to the entrance?
"""
def detect_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next  #: Phase 1: slow goes to {slow.val}, fast goes to {fast.val if fast else "the end"}.
        if slow is fast:
            break
    else:
        return None
    slow = head  #_ head #: They met at {fast.val}. Phase 2: put slow back at the head. Both now move one step at a time.
    while slow is not fast:
        slow, fast = slow.next, fast.next  #_ fast.next #: One step each: {slow.val} and {fast.val}.
    return slow  #: They meet at {slow.val}, the entrance of the circle.

# view: chain(slow=slow, fast=fast)
# demo: detect_cycle(linked([1, 2, 3, 4, 5, 6], loop=2))
# test: detect_cycle(linked([3, 2, 0, -4], loop=1)).val == 2
# test: detect_cycle(linked([1, 2], loop=0)).val == 1
# test: detect_cycle(linked([1])) is None
# test: detect_cycle(linked([1, 2, 3, 4], loop=3)).val == 4

"""
141. Linked List Cycle
level: easy
pattern: Linked List
tags: linked-list, two-pointers
lessons: fast-slow-pointers, cycle-detection
name: Fast and slow pointers
task: Say whether following the arrows of a linked list leads you around in a circle instead of to an end.
idea: Send two pointers, one walking and one running twice as fast. Without a circle the runner reaches the end. In a circle the gap shrinks by one each step, so they must meet.
eli5: Two runners on a track: if it is a loop, the faster one laps the slower one sooner or later. If the road ends, they never see each other again.
time: O(n)
space: O(1)
brute: Remember every node in a set and stop at one you know. | O(n) | O(n)
spot: You have to detect a loop without extra memory | Steps are defined by "go to the next one"
trap: Check both fast and fast.next before jumping two nodes | Compare the nodes themselves, not their values
hint: What happens to the distance between a fast and a slow runner on a circular track? | When can you be certain that there is no loop?
"""
def has_cycle(head):
    slow = fast = head  #: Both start at the first node.
    while fast and fast.next:  #_ fast.next
        slow = slow.next
        fast = fast.next.next  #_ fast.next.next #: slow moves one step to {slow.val}, fast moves two steps{f" to {fast.val}" if fast else " and runs off the end"}.
        if slow is fast:
            return True  #: They stand on the same node {slow.val}. Only a circle makes that possible.
    return False

# view: chain(slow=slow, fast=fast)
# demo: has_cycle(linked([3, 2, 0, 4, 7, 9], loop=2))
# test: has_cycle(linked([3, 2, 0, -4], loop=1)) is True
# test: has_cycle(linked([1, 2], loop=0)) is True
# test: has_cycle(linked([1, 2, 3])) is False
# test: has_cycle(None) is False

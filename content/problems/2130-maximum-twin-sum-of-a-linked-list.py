"""
2130. Maximum Twin Sum of a Linked List
level: medium
pattern: Linked List
tags: linked-list, two-pointers, stack
lessons: fast-slow-pointers, reverse-linked-list
name: Reverse the second half
task: In a linked list of even length, the first node is the twin of the last, the second of the second to last, and so on. Find the largest sum of a pair of twins.
idea: You can't walk a linked list backwards, but you can turn its second half around. Then walk from both ends at the same time.
eli5: Fold a paper strip in the middle, and the numbers that belong together lie on top of each other.
time: O(n)
space: O(1)
brute: Copy the values into an array and use two positions. | O(n) | O(n)
spot: Pairs from both ends of a list | The middle and a reversal solve it without extra memory
trap: Stop when the reversed half ends | The first half still points at the old middle
hint: How do you find the middle? | What would let you read the second half from the back?
"""
def pair_sum(head):
    slow = fast = head
    while fast:
        slow, fast = slow.next, fast.next.next  #_ slow.next, fast.next.next
    #: fast has left the list, so slow stands at the start of the second half: {slow.val}.
    back = None
    while slow:
        slow.next, back, slow = back, slow, slow.next  #_ back, slow, slow.next #: Turn {back.val} around: it points to {back.next.val if back.next else "nothing"}.
    best = 0
    while back:
        best = max(best, head.val + back.val)  #_ head.val + back.val #: Twins {head.val} + {back.val} = {head.val + back.val}. The best so far is {best}.
        head, back = head.next, back.next
    return best

# view: chain(head=head, slow=slow, back=back), show(best=best)
# demo: pair_sum(linked([5, 4, 2, 1, 7, 3]))
# test: pair_sum(linked([5, 4, 2, 1])) == 6
# test: pair_sum(linked([4, 2, 2, 3])) == 7
# test: pair_sum(linked([1, 100000])) == 100001

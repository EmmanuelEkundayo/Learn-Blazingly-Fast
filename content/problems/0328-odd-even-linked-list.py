"""
328. Odd Even Linked List
level: medium
pattern: Linked List
tags: linked-list
lessons: two-pointers, merge-linked-lists
name: Two braided lists
task: Put the nodes at odd positions (first, third, fifth …) before those at even positions. The order within both groups stays the same. Use no extra space.
idea: Odd and even nodes take turns, so each group can hop over the other. Pull the two strands apart, then tie the even one behind the odd one.
eli5: A zip has teeth from the left and the right in turn. Open it, then lay one side behind the other.
time: O(n)
space: O(1)
brute: Collect both groups in arrays and link them again. | O(n) | O(n)
spot: Nodes alternate between two groups | Rewire in place and keep the order
trap: Remember the first even node, you need it at the end | Positions count, not values
hint: After node 1, which node comes next in the odd group? | You need to keep three things: the end of both strands and the start of the even one.
"""
def odd_even_list(head):
    if not head:
        return None
    odd, even = head, head.next
    evens = even  #: The odd strand starts with {odd.val}, the even one with {even.val}. Remember that start.
    while even and even.next:  #_ even and even.next
        odd.next = odd = even.next  #_ even.next #: The odd strand jumps over {even.val} to {odd.val}.
        even.next = even = odd.next  #_ odd.next #: The even strand jumps over {odd.val} {f"to {even.val}" if even else "and ends"}.
    odd.next = evens  #_ odd.next = evens #: Tie the even strand, which starts with {evens.val}, behind the odd one.
    return head

# view: chain(odd=odd, even=even, evens=evens)
# demo: odd_even_list(linked([1, 2, 3, 4, 5]))
# test: values(odd_even_list(linked([1, 2, 3, 4, 5]))) == [1, 3, 5, 2, 4]
# test: values(odd_even_list(linked([2, 1, 3, 5, 6, 4, 7]))) == [2, 3, 6, 7, 1, 5, 4]
# test: odd_even_list(None) is None
# test: values(odd_even_list(linked([1, 2]))) == [1, 2]

"""
234. Palindrome Linked List
level: easy
pattern: Linked List
tags: linked-list, two-pointers
lessons: fast-slow-pointers, reverse-linked-list
name: Reverse the second half
task: Decide whether the values of a linked list read the same in both directions. Aim for constant extra space.
idea: You cannot walk backwards in a linked list, but you can turn the second half around. Then compare it with the first half node by node.
eli5: Fold a strip of paper in the middle. If the letters that touch are always the same, the word is a palindrome.
time: O(n)
space: O(1)
brute: Copy the values into an array and compare both ends. | O(n) | O(n)
spot: You need the values from back to front without extra memory | Two halves have to be compared
trap: With an odd number of nodes the middle one takes no part | In real code, put the list back together afterwards
hint: How do you find where the second half begins? | Which arrows would you turn so that both halves can be read toward the middle?
"""
def is_palindrome(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    prev = None  #: A fast and a slow pointer found the middle: {slow.val}. Now reverse everything from here on.
    while slow:
        slow.next, prev, slow = prev, slow, slow.next  #_ prev, slow, slow.next #: Turn around the arrow of {prev.val}.
    left, right = head, prev
    while right:
        if left.val != right.val:  #_ left.val != right.val
            return False  #: {left.val} and {right.val} differ. Not a palindrome.
        left, right = left.next, right.next  #: Those two match. Go on with the next pair.
    return True  #: Every pair matched.

# view: chain(slow=slow, left=left, right=right, prev=prev if left is None else None)
# demo: is_palindrome(linked([1, 2, 3, 2, 1]))
# test: is_palindrome(linked([1, 2, 2, 1])) is True
# test: is_palindrome(linked([1, 2])) is False
# test: is_palindrome(linked([7])) is True
# test: is_palindrome(linked([1, 2, 3, 2, 1])) is True

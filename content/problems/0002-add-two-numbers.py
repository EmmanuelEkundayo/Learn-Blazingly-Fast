"""
2. Add Two Numbers
level: medium
pattern: Linked List
tags: linked-list, math
lessons: merge-linked-lists
name: Column addition
task: Two numbers are stored as linked lists of digits, with the ones digit first. Add them and return the sum in the same form.
idea: The lists are already in the order in which you add on paper. Add digit by digit, write the ones digit of each sum and carry the rest.
eli5: Written addition as in school: start with the ones, write down one digit, and keep the carry in your head.
time: O(max(m, n))
space: O(1) besides the answer
brute: Turn both lists into numbers, add them, and split the sum again. | O(m + n) | O(m + n)
spot: Numbers too long for a built-in type | Digits arrive from the smallest place
trap: The lists can have different lengths: treat missing digits as 0 | A final carry needs a node of its own, as in 5 + 5
hint: What do you write and what do you carry for 7 + 8? | When are you completely finished?
"""
def add_numbers(a, b):
    tail = dummy = ListNode("·")
    carry = 0
    while a or b or carry:  #_ carry
        x, y = a.val if a else 0, b.val if b else 0
        total = x + y + carry
        carry, digit = divmod(total, 10)  #_ divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next  #: {x} + {y}{f" + {total - x - y} carried" if total - x - y else ""} = {total}. Write {digit}{f" and carry {carry}" if carry else ""}.
        a, b = a.next if a else None, b.next if b else None
    return dummy.next

# view: chain(a=a, b=b, tail=tail), show(carry=carry)
# demo: add_numbers(linked([2, 4, 9]), linked([5, 6, 4]))
# test: values(add_numbers(linked([2, 4, 3]), linked([5, 6, 4]))) == [7, 0, 8]
# test: values(add_numbers(linked([0]), linked([0]))) == [0]
# test: values(add_numbers(linked([9, 9, 9]), linked([1]))) == [0, 0, 0, 1]

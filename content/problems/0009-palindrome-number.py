"""
9. Palindrome Number
level: easy
pattern: Math & Geometry
tags: math
lessons: two-pointers
name: Reverse half of it
task: Does a whole number read the same from both sides? Do not turn it into text.
idea: Take digits off the end and build the reversed half, until it is at least as long as what is left. Then the two halves must be equal.
eli5: Fold a strip with digits in the middle and see whether the two halves are the same.
time: O(log n)
space: O(1)
brute: Compare the text with its reverse. | O(log n) | O(log n)
spot: Symmetry of digits | Half of the work is enough
trap: Negative numbers are never palindromes, and neither are numbers ending in 0, except 0 | With an odd number of digits, drop the middle one
hint: When have you reversed enough digits? | What do you do with the middle digit of 12321?
"""
def is_palindrome(x):
    if x < 0 or (x % 10 == 0 and x != 0):  #_ x % 10 == 0 and x != 0
        return False
    left, right = x, 0
    while left > right:  #_ left > right
        right = right * 10 + left % 10  #_ right * 10 + left % 10
        left //= 10  #: Move the last digit over: left is {left}, and the reversed right half is {right}.
    return left == right or left == right // 10  #_ right // 10 #: {f"{left} equals {right}" if left == right else f"Without the middle digit, {right} becomes {right // 10}, and that {'equals' if left == right // 10 else 'is not'} {left}"}.

# view: row(str(left), label='left'), row(str(right) if right else None, label='right reversed')
# demo: is_palindrome(1234321)
# test: is_palindrome(121) is True
# test: is_palindrome(-121) is False
# test: is_palindrome(10) is False
# test: is_palindrome(1221) is True
# test: is_palindrome(0) is True

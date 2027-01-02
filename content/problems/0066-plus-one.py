"""
66. Plus One
level: easy
pattern: Math & Geometry
tags: array, math
lessons: merge-linked-lists
task: A whole number is stored as a list of digits. Add one to it.
idea: Start at the last digit. A 9 becomes 0 and passes the one on to the left; any other digit simply grows, and you are finished.
eli5: The mileage counter in a car: the last wheel turns by one, and only when it jumps from 9 to 0 does the next wheel move.
time: O(n)
space: O(1)
brute: Turn the list into a number, add one and split it again. | O(n) | O(n)
spot: Calculations digit by digit | The carry ends at the first digit that is not 9
trap: 999 needs a new digit at the front | Stop as soon as there is no carry left
hint: What happens to 1299 when you add one? | When can you stop early?
"""
def plus_one(digits):
    for i in range(len(digits) - 1, -1, -1):  #_ len(digits) - 1, -1, -1
        if digits[i] < 9:
            digits[i] += 1  #: This digit is below 9. Add one, and we are done.
            return digits
        digits[i] = 0  #_ 0 #: 9 + 1 = 10: write 0 and carry the one to the left.
    return [1] + digits  #_ [1] + digits #: The one is carried out of the front, so the number gets a new first digit.

# view: row(digits, i=i)
# demo: plus_one([4, 2, 9, 9, 9])
# test: plus_one([1, 2, 3]) == [1, 2, 4]
# test: plus_one([9, 9]) == [1, 0, 0]
# test: plus_one([0]) == [1]

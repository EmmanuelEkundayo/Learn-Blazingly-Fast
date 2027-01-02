"""
201. Bitwise AND of Numbers Range
level: medium
pattern: Bit Manipulation
tags: math
lessons: bitmask-dp
name: Keep the common beginning
task: Combine all whole numbers from left to right with AND. Return the result.
idea: While you count up, every bit that changes is 0 at least once. Only the front part that both ends share never changes. So cut bits off both until they are equal.
eli5: A mileage counter runs from 5213 to 5298. Only the first two digits stood still the whole way.
time: O(log n)
space: O(1)
brute: Combine all numbers one after the other. | O(right - left) | O(1)
spot: AND over a whole range | Bits that stay the same while you count
trap: Shift the result back to its place | The range can contain billions of numbers
hint: Write 26 to 30 in binary below each other. Which columns contain no 0? | What do the two ends have in common?
"""
def range_bitwise_and(left, right):
    shift = 0  #: {left} is {left:b} and {right} is {right:b}. Look for the beginning they share.
    while left < right:  #_ left < right
        left, right, shift = left >> 1, right >> 1, shift + 1  #_ left >> 1, right >> 1, shift + 1 #: They differ, so the last bit was 0 somewhere in between. Cut it off: {left:b} and {right:b}.
    return left << shift  #_ left << shift #: Both are {left:b}. Put {shift} zero{"s" * (shift != 1)} back at the end: {left << shift:b} is {left << shift}.

# view: bits(left, n=5), bits(right, n=5), show(shift=shift)
# demo: range_bitwise_and(26, 30)
# test: range_bitwise_and(5, 7) == 4
# test: range_bitwise_and(0, 0) == 0
# test: range_bitwise_and(1, 2147483647) == 0
# test: range_bitwise_and(12, 15) == 12

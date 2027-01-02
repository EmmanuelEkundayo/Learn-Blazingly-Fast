"""
136. Single Number
level: easy
pattern: Bit Manipulation
tags: array, bit-manipulation
lessons: xor-linked-list, bitmask-dp
name: XOR
task: In a list every number appears twice, except one. Find that one with constant extra space.
idea: XOR of two equal numbers is 0, and the order does not matter. So if you XOR everything together, all pairs disappear and the single number is left.
eli5: A light switch for every number: the first time you see it, the light goes on, the second time off. In the end just one light is on.
time: O(n)
space: O(1)
brute: Count every number in a dictionary. | O(n) | O(n)
spot: Everything comes in pairs except one | Constant memory is required
trap: Works for "twice", not for "three times" | Start with 0, which changes nothing
hint: What is x ^ x? And x ^ 0? | Does the order matter when you XOR many numbers?
"""
def single_number(nums):
    left = 0  #_ 0 #: Start with 0, where every bit is off.
    for i, x in enumerate(nums):
        left ^= x  #_ left ^= x #: XOR with {x} ({x:04b}): every 1 in it flips that bit. Now we have {left:04b} = {left}.
    return left

# view: row(nums, i=i), bits(x, n=4, label='x'), bits(left, n=4)
# demo: single_number([4, 9, 12, 4, 12])
# test: single_number([2, 2, 1]) == 1
# test: single_number([4, 1, 2, 1, 2]) == 4
# test: single_number([7]) == 7

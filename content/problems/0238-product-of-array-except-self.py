"""
238. Product of Array Except Self
level: medium
pattern: Arrays & Hashing
tags: array, prefix-sum
lessons: prefix-sum
task: For every position in a list, return the product of all the other numbers. Do it without division and in linear time.
idea: Everything except position i is what lies to its left times what lies to its right. One pass from the left and one from the right collect both products.
eli5: Each person in a line wants to know the combined score of everyone else. One message travels down the line and another travels back, and each person multiplies the two they receive.
time: O(n)
space: O(1) besides the answer
brute: Multiply all the others again for every position. | O(n²) | O(1)
spot: The answer at i depends on everything before and after i | Division is not allowed, or zeros would break it
trap: Write the running product into the answer before multiplying in the current number | Dividing the total product by nums[i] fails as soon as there is a zero
hint: Split "all except i" into two parts that are easy to build up. | Can the second pass multiply straight into the output of the first?
"""
def product_except_self(nums):
    out = [1] * len(nums)
    left = 1  #: left is the product of everything before the current position. Nothing yet, so 1.
    for i in range(len(nums)):
        out[i] = left  #: Everything left of position {i} multiplies to {left}. Store it.
        left *= nums[i]  #_ nums[i]
    right = 1  #: Now walk back. right is the product of everything after the position.
    for i in range(len(nums) - 1, -1, -1):
        out[i] *= right  #_ right #: Everything right of position {i} multiplies to {right}, so the answer here is {out[i]}.
        right *= nums[i]
    return out

# view: row(nums, i=i), row(out, hot=i), show(left=left, right=right)
# demo: product_except_self([2, 3, 4, 5])
# test: product_except_self([1, 2, 3, 4]) == [24, 12, 8, 6]
# test: product_except_self([-1, 1, 0, -3, 3]) == [0, 0, 9, 0, 0]
# test: product_except_self([0, 0]) == [0, 0]

"""
172. Factorial Trailing Zeroes
level: medium
pattern: Math & Geometry
tags: math
lessons: prefix-sum
name: Count the fives
task: How many zeros are at the end of n! = 1 · 2 · 3 · … · n? Don't calculate the product.
idea: Every zero at the end needs a 2 and a 5. There are plenty of twos, so count the fives. Every 5th number has one, every 25th a second one, and so on.
eli5: One 2 and one 5 always make a 10. Twos lie around everywhere, so only the number of fives decides how many tens you can build.
time: O(log n)
space: O(1)
brute: Calculate n! and count the zeros. | O(n²) with large numbers | O(n)
spot: Factors instead of the number itself | Zeros at the end mean factors of 10
trap: 25, 50 and 75 contain two fives | n! gets far too large to write down
hint: Which factors make a number end in 0? | How many numbers up to 130 can be divided by 25?
"""
def trailing_zeroes(n):
    zeros, power = 0, 5
    while power <= n:  #_ power <= n
        zeros += n // power  #_ n // power #: {n // power} of the numbers up to {n} can be divided by {power}. Each brings {"a" if power == 5 else "another"} five. That makes {zeros}.
        power *= 5  #_ power *= 5
    return zeros  #: {power} is larger than {n}, so there are no more fives. {n}! ends in {zeros} zeros.

# view: bag(trail(power if power and power <= n else None, n // power), label='fives', hot=power), show(n=n, power=power, zeros=zeros)
# demo: trailing_zeroes(130)
# test: trailing_zeroes(3) == 0
# test: trailing_zeroes(5) == 1
# test: trailing_zeroes(25) == 6
# test: trailing_zeroes(0) == 0

"""
1071. Greatest Common Divisor of Strings
level: easy
pattern: Math & Geometry
tags: string, math
lessons: z-algorithm
name: Euclid on the lengths
task: Find the longest text that gives both words when it is repeated. "ab" gives "abab", for example. If there is none, return an empty text.
idea: If both words are built from the same block, it doesn't matter which one comes first. Then the block is as long as the greatest common divisor of their lengths.
eli5: Two walls are built from equal bricks. The longest brick that fits both is found from the lengths of the walls alone.
time: O(n + m)
space: O(n + m)
brute: Try every beginning of the shorter word, longest first. | O(n · (n + m)) | O(n)
spot: A text that is repeated several times | Divisibility, but with texts
trap: Check first that the words share a block at all | The answer is not simply the shorter word
hint: If both words are made of the same block, what is a + b compared with b + a? | How long can the block be if it has to fit 10 and 6 letters?
"""
def gcd_of_strings(a, b):
    if a + b != b + a:  #_ b + a
        return ""
    x, y = len(a), len(b)  #: Both orders give the same text, so the words share a block. Their lengths are {x} and {y}.
    while y:
        x, y = y, x % y  #_ y, x % y #: Divide and keep the remainder: now {x} and {y}.
    return a[:x]  #_ a[:x] #: The remainder is 0, so {x} is the greatest common divisor. The block is "{a[:x]}".

# view: row(a, done=range(x) if y == 0 else None), row(b, done=range(x) if y == 0 else None), show(x=x, y=y)
# demo: gcd_of_strings("ababababab", "ababab")
# test: gcd_of_strings("ABCABC", "ABC") == "ABC"
# test: gcd_of_strings("ABABAB", "ABAB") == "AB"
# test: gcd_of_strings("LEET", "CODE") == ""

"""
43. Multiply Strings
level: medium
pattern: Math & Geometry
tags: string, math
lessons: merge-linked-lists
name: Written multiplication
task: Two numbers are given as texts. Return their product as a text without converting the whole texts to numbers.
idea: The product of digit i and digit j always lands in the places i + j and i + j + 1. Add each small product there and carry as you go.
eli5: Written multiplication from school, with every small product dropped straight into its column instead of writing row under row.
time: O(m · n)
space: O(m + n)
brute: Add the first number to itself as often as the second says. | exponential in the number of digits | O(m + n)
spot: Numbers too long for normal types | Each digit pair has a fixed place in the result
trap: Remove leading zeros, but keep one for the product 0 | Work from the last digits to the first
hint: How many digits can the product of an m-digit and an n-digit number have? | In which column does 30 · 400 belong?
"""
def multiply(a, b):
    out = [0] * (len(a) + len(b))  #: A {len(a)}-digit times a {len(b)}-digit number has at most {len(a) + len(b)} digits.
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            total = int(a[i]) * int(b[j]) + out[i + j + 1]  #_ out[i + j + 1]
            out[i + j + 1] = total % 10  #_ total % 10
            out[i + j] += total // 10  #_ total // 10 #: {a[i]} × {b[j]} plus what was there is {total}. Write {total % 10} at place {i + j + 1} and add {total // 10} to place {i + j}.
    return "".join(map(str, out)).lstrip("0") or "0"

# view: row(a, i=i), row(b, j=j), row(out, hot=i + j + 1 if i is not None else None, seen=i + j if i is not None else None)
# demo: multiply("123", "45")
# test: multiply("2", "3") == "6"
# test: multiply("123", "456") == "56088"
# test: multiply("0", "52") == "0"
# test: multiply("999", "999") == "998001"

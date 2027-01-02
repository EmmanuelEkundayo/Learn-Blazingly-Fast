"""
12. Integer to Roman
level: medium
pattern: Math & Geometry
tags: string, greedy
lessons: coin-change
name: Largest sign first
task: Write a number from 1 to 3999 in Roman numerals. 4 is IV and 9 is IX, and the same holds for tens and hundreds.
idea: Put the special pairs such as CM and IV in the table of signs. Then it is like paying with coins: take the largest one that still fits, again and again.
eli5: Pay 2749 with as few notes as possible: always hand over the biggest note that is not too much.
time: O(1), there are at most 15 signs
space: O(1)
brute: Write the signs one by one, then replace IIII by IV and so on. | O(1) | O(1)
spot: Split a number into fixed parts | Taking the largest part first is always right here
trap: Without the pairs (900, 400, 90 …) you would write DCCCC for 900 | A sign may be used more than once, so repeat before you go on
hint: Which sign comes first in 2749? | How can the table make IV and IX ordinary cases?
"""
def int_to_roman(num):
    signs = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
             (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
    out = ""  #: The table holds all signs, and pairs such as CM as well. Start with the largest.
    for value, sign in signs:
        while num >= value:  #_ num >= value
            out += sign  #_ out += sign
            num -= value  #_ num -= value #: {value} fits. Write {sign}, and {num} is left.
    return out

# view: row([s for _, s in signs], label='sign', hot=[i for i, (v, _) in enumerate(signs) if v == value]), row([v for v, _ in signs], label='value', hot=[i for i, (v, _) in enumerate(signs) if v == value]), show(num=num, out=out)
# demo: int_to_roman(2749)
# test: int_to_roman(3749) == "MMMDCCXLIX"
# test: int_to_roman(58) == "LVIII"
# test: int_to_roman(1994) == "MCMXCIV"
# test: int_to_roman(4) == "IV"

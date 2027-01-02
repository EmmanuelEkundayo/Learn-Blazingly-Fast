"""
13. Roman to Integer
level: easy
pattern: Math & Geometry
tags: string, hash-table
lessons: hash-table-internals
task: Read a Roman number such as MCMXCIV and return its value.
idea: Normally you add the letters. But if a letter stands before a larger one, it is subtracted, so one look to the right decides the sign.
eli5: A small coin on the left of a bigger one means "minus this much". Everywhere else it means plus.
time: O(n)
space: O(1)
brute: List the six special pairs and treat them separately. | O(n) | O(1)
spot: A rule depends on the next symbol | Symbols have fixed values
trap: The last letter has no right neighbour and is always added | IX is 9, XI is 11
hint: What distinguishes the I in IV from the I in VI? | Which neighbour do you have to look at?
"""
VALUE = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}

def roman_to_int(s):
    total = 0
    for i, ch in enumerate(s):
        if i + 1 < len(s) and VALUE[ch] < VALUE[s[i + 1]]:  #_ VALUE[ch] < VALUE[s[i + 1]]
            total -= VALUE[ch]  #_ total -= VALUE[ch] #: {ch} ({VALUE[ch]}) stands before the larger {s[i + 1]}, so subtract it: {total}.
        else:
            total += VALUE[ch]  #: Add {ch} ({VALUE[ch]}): {total}.
    return total

# view: row(s, i=i, seen=i + 1 if i is not None else None), show(total=total)
# demo: roman_to_int("MCMXCIV")
# test: roman_to_int("III") == 3
# test: roman_to_int("LVIII") == 58
# test: roman_to_int("MCMXCIV") == 1994

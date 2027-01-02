"""
91. Decode Ways
level: medium
pattern: 1-D DP
tags: string, dynamic-programming
lessons: memoization-vs-tabulation, digit-dp
task: Letters were turned into numbers, A to 1 up to Z to 26, and written without gaps. In how many ways can a row of digits be read back?
idea: The last letter used either one digit or two. So the ways for the first i digits are those for i - 1 (if the last digit is valid) plus those for i - 2 (if the last two are).
eli5: Read "226" from the end: the last letter was 6, or it was 26. Count the ways to read what stands in front of it in each case and add them.
time: O(n)
space: O(n), or O(1) with two variables
brute: Try one and two digits at every position. | O(2ⁿ) | O(n)
spot: Count the ways to split something from the left to the right | The last piece has few possible lengths
trap: A 0 is no letter on its own; it only works in 10 and 20 | "06" is not a 6
hint: How can the last letter of the message have been written? | When is a pair of digits a letter?
"""
def num_decodings(s):
    ways = [1] + [0] * len(s)  #: ways[i] counts the readings of the first i digits. Nothing at all has one reading.
    for i in range(1, len(s) + 1):
        if s[i - 1] != "0":  #_ s[i - 1] != "0"
            ways[i] += ways[i - 1]  #: "{s[i - 1]}" alone is a letter. Readings of what is in front of it: {ways[i - 1]}.
        if i > 1 and 10 <= int(s[i - 2:i]) <= 26:  #_ 10 <= int(s[i - 2:i]) <= 26
            ways[i] += ways[i - 2]  #_ ways[i - 2] #: "{s[i - 2:i]}" is a letter too. Add the {ways[i - 2]} from in front of it: {ways[i]} in total.
    return ways[-1]

# view: row(s, hot=i - 1 if i else None), row(ways, i=i)
# demo: num_decodings("2261")
# test: num_decodings("12") == 2
# test: num_decodings("226") == 3
# test: num_decodings("06") == 0
# test: num_decodings("2101") == 1

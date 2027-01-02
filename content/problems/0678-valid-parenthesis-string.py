"""
678. Valid Parenthesis String
level: medium
pattern: Greedy
tags: string, stack, dynamic-programming
lessons: expression-evaluation
name: A range of open brackets
task: A text consists of (, ) and *. Each star can be an opening bracket, a closing one, or nothing. Can the text be made correct?
idea: You do not have to decide what a star is. Keep the smallest and the largest number of brackets that could be open at the moment. In the end zero must be possible.
eli5: You count people in a room, but some door signals are unclear. Keep "at least" and "at most". If "at most" drops below zero something is wrong, and at closing time zero must be possible.
time: O(n)
space: O(1)
brute: Try all three meanings of every star. | O(3ⁿ) | O(n)
spot: Uncertain steps, and only a total matters | A range can stand for many possibilities
trap: The smallest count never goes below 0 | If the largest count goes below 0, no choice can help
hint: How many brackets can be open after "(*"? | When is it certainly too late?
"""
def check_valid_string(s):
    least = most = 0
    for i, ch in enumerate(s):
        least += 1 if ch == "(" else -1  #_ 1 if ch == "(" else -1
        most += -1 if ch == ")" else 1  #_ -1 if ch == ")" else 1
        if most < 0:
            return False  #: Even with every star as an opening bracket, there is one ) too many.
        least = max(least, 0)  #: After "{ch}" between {least} and {most} brackets can be open.
    return least == 0  #_ least == 0 #: At the end zero open brackets {"is possible, so the text is valid" if least == 0 else "is impossible"}.

# view: row(s, i=i), show(least=least, most=most)
# demo: check_valid_string("(*)(*))")
# test: check_valid_string("()") is True
# test: check_valid_string("(*))") is True
# test: check_valid_string("(((*)") is False
# test: check_valid_string(")(") is False

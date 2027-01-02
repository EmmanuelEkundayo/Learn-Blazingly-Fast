"""
224. Basic Calculator
level: hard
pattern: Stack
tags: string, math, recursion
lessons: expression-evaluation, monotonic-stack
name: Save the outer sum
task: Work out the value of a text with numbers, +, -, parentheses and spaces, without using eval.
idea: Keep a running total and the sign of the next number. At an opening parenthesis, put both on a stack and start fresh. At the closing one, take them back and add the result.
eli5: While cooking, the phone rings. You write down where you were, take the call, and afterwards go on from your note.
time: O(n)
space: O(n)
brute: Find the innermost parentheses, work them out, replace them, and repeat. | O(n²) | O(n)
spot: Parentheses inside parentheses | Something has to wait until an inner part is done
trap: Numbers can have several digits | Add the last number at the end, when no sign follows it
hint: What do you have to remember when a parenthesis opens? | The total before it, and whether a plus or a minus stood in front.
"""
def calculate(s):
    total, sign, num, stack = 0, 1, 0, []
    for i, c in enumerate(s):
        if c.isdigit():
            num = num * 10 + int(c)  #_ num * 10 + int(c) #: Read the number {num}.
        elif c in "+-":
            total += sign * num  #_ total += sign * num
            num, sign = 0, 1 if c == "+" else -1  #: The number before "{c}" is complete: the total is {total}. The next one is {"added" if sign > 0 else "subtracted"}.
        elif c == "(":
            stack += [total, sign]
            total, sign = 0, 1  #: Save the total {stack[-2]} and the sign in front of the parenthesis. Start again at 0.
        elif c == ")":
            total += sign * num
            num = 0
            total = stack.pop() * total + stack.pop()  #_ stack.pop() * total + stack.pop() #: The parenthesis is done. Back in the outer sum, the total is {total}.
    return total + sign * num  #: Add the last number. The result is {total + sign * num}.

# view: row(s, i=i), row(stack), show(total=total, sign='+' if sign == 1 else '-' if sign else None, num=num)
# demo: calculate("8-(12-3)+2")
# test: calculate("1 + 1") == 2
# test: calculate(" 2-1 + 2 ") == 3
# test: calculate("(1+(4+5+2)-3)+(6+8)") == 23
# test: calculate("-(3-(2-10))") == -11

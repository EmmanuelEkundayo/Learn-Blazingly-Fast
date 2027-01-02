"""
150. Evaluate Reverse Polish Notation
level: medium
pattern: Stack
tags: array, math
lessons: expression-evaluation
task: Calculate an expression in which every operator comes after its two numbers, such as 2 1 + 3 *. Division drops the fraction.
idea: By the time an operator appears, its two numbers are the two newest unfinished results. Pop both, calculate, and push the result back as a new number.
eli5: Cooking from a pile of ingredients: "mix" always means take the top two things, mix them, and put the bowl back on the pile.
time: O(n)
space: O(n)
brute: Search the list for the first operator, replace three items by one, and repeat. | O(n²) | O(n)
spot: Operators follow their operands | Results are needed again in reverse order of creation
trap: The first number popped is the right-hand one: it matters for - and / | Use int(a / b), because // rounds negative results down
hint: When you read +, where are the two numbers it needs? | Which of the two popped numbers stood on the left?
"""
def eval_rpn(tokens):
    stack = []
    for i, t in enumerate(tokens):
        if t not in "+-*/":
            stack.append(int(t))  #: {t} is a number. Put it on the stack.
            continue
        b, a = stack.pop(), stack.pop()  #_ b, a
        if t == "+":
            value = a + b
        elif t == "-":
            value = a - b
        elif t == "*":
            value = a * b
        else:
            value = int(a / b)
        stack.append(value)  #_ value #: {t} takes the two newest numbers: {a} {t} {b} = {value}. The result goes back on the stack.
    return stack[0]

# view: row(tokens, i=i, dim=range(i or 0)), row(stack, top=len(stack) - 1)
# demo: eval_rpn(["8", "3", "-", "4", "2", "+", "*"])
# test: eval_rpn(["2", "1", "+", "3", "*"]) == 9
# test: eval_rpn(["4", "13", "5", "/", "+"]) == 6
# test: eval_rpn(["7", "-2", "/"]) == -3
# test: eval_rpn(["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]) == 22

"""
20. Valid Parentheses
level: easy
pattern: Stack
tags: string
lessons: expression-evaluation, monotonic-stack
task: A text consists of the brackets ( ) [ ] { }. Check that every bracket is closed by one of the same kind and in the right order.
idea: The bracket that was opened last must be closed first. That is exactly what a stack gives you: push the openers and compare each closer with the top.
eli5: Put on socks, then shoes. You have to take off the shoes before the socks. Brackets work the same way: last on, first off.
time: O(n)
space: O(n)
brute: Remove (), [] and {} over and over until nothing changes. | O(n²) | O(n)
spot: Things are nested and must be closed in reverse order | The most recent open item is the only one you need
trap: A closer with an empty stack is an error, so check before you pop | At the end the stack must be empty, or something was never closed
hint: When you meet a closing bracket, which opening one must it belong to? | What should be left over once the whole text has been read?
"""
def is_valid(s):
    partner = {")": "(", "]": "[", "}": "{"}
    stack = []  #: The stack will hold brackets that are still open.
    for i, ch in enumerate(s):
        if ch not in partner:
            stack.append(ch)  #: {ch} opens something. Put it on the stack.
        elif stack and stack[-1] == partner[ch]:  #_ stack[-1] == partner[ch]
            stack.pop()  #: {ch} closes the {partner[ch]} on top of the stack. Both are done.
        else:
            return False  #: {ch} does not fit {"the " + stack[-1] + " on top" if stack else "an empty stack"}. Invalid.
    return not stack  #_ not stack #: The text is over and the stack is {"empty, so every bracket was closed" if not stack else "not empty, so something stayed open"}.

# view: row(s, i=i, done=range(i or 0)), row(stack, top=len(stack) - 1)
# demo: is_valid("{[()]()}")
# test: is_valid("()[]{}") is True
# test: is_valid("(]") is False
# test: is_valid("([)]") is False
# test: is_valid("((") is False
# test: is_valid("]") is False

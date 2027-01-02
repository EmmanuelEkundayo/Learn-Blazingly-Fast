"""
2390. Removing Stars From a String
level: medium
pattern: Stack
tags: string
lessons: monotonic-stack
task: Every star in a text deletes the nearest letter to its left that is still there, and the star itself. Return what is left.
idea: The nearest letter to the left is always the one you read last. So put letters on a stack, and let every star take one off.
eli5: A star is the delete key on your keyboard. It always removes the last letter you typed.
time: O(n)
space: O(n)
brute: Search for the first star, remove it with its letter, and start again. | O(n²) | O(n)
spot: Something cancels the thing right before it | Undo
trap: Remove the star too | Deleting inside a text shifts everything behind it
hint: Which letter does a star remove, seen from the left? | Which data structure gives you the newest item first?
"""
def remove_stars(s):
    stack = []
    for i, c in enumerate(s):
        if c == "*":  #_ c == "*"
            gone = stack.pop()  #_ stack.pop() #: A star deletes the last letter that is left, "{gone}".
        else:
            stack.append(c)  #_ stack.append(c) #: Put "{c}" on the stack.
    return "".join(stack)

# view: row(s, i=i), row(stack, top=len(stack) - 1)
# demo: remove_stars("cod*at**e")
# test: remove_stars("leet**cod*e") == "lecoe"
# test: remove_stars("erase*****") == ""
# test: remove_stars("abc") == "abc"

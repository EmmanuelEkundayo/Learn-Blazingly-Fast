"""
22. Generate Parentheses
level: medium
pattern: Backtracking
tags: string, recursion
lessons: dfs-graph, expression-evaluation
task: Write down all correct ways to arrange n pairs of brackets.
idea: Build the text from left to right and only make moves that can still end well: open while brackets are left, close only if something is open. Then every finished text is correct.
eli5: Stack boxes inside boxes. You can open a new box as long as you have one, and you can only close a box that is open.
time: O(4ⁿ / √n), the number of answers
space: O(n)
brute: Write all texts of 2n brackets and keep the correct ones. | O(n · 4ⁿ) | O(n)
spot: All valid sequences built step by step | You can tell early that a beginning is hopeless
trap: Two counters are enough; you do not need to test finished texts | Close only when fewer were closed than opened
hint: When are you allowed to write an opening bracket? | And when a closing one?
"""
def generate_parenthesis(n):
    out = []
    def write(text, opened, closed):
        if closed == n:
            out.append(text)  #: All {n} pairs are closed: {text} is complete.
            return
        here = text  #: We have "{text}". {"We may open another one" if opened < n else "All are opened"}{", and close one." if closed < opened else "."}
        if opened < n:  #_ opened < n
            write(text + "(", opened + 1, closed)
        if closed < opened:  #_ closed < opened
            write(text + ")", opened, closed + 1)  #_ closed + 1
    write("", 0, 0)
    return out

# view: row(text), show(opened=opened, closed=closed), row(out)
# demo: generate_parenthesis(3)
# test: sorted(generate_parenthesis(3)) == ["((()))", "(()())", "(())()", "()(())", "()()()"]
# test: generate_parenthesis(1) == ["()"]
# test: len(generate_parenthesis(5)) == 42

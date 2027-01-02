"""
155. Min Stack
level: medium
pattern: Stack
tags: design
lessons: min-stack
task: Build a stack that can also tell you its smallest value at any moment, with every operation taking constant time.
idea: Everything below an element stays unchanged for as long as it is on the stack. So store next to each element the minimum of the stack up to there.
eli5: Pile up plates and write on each one the smallest number in the pile so far. Whichever plate is on top tells you the minimum, even after you take some off.
time: O(1) for every operation
space: O(n)
brute: Search the whole stack for the minimum each time. | O(n) per query | O(1)
spot: A structure must also answer a question about all its contents | Removals only undo the most recent insertion
trap: A single variable for the minimum breaks as soon as the minimum is popped | With a second stack, push equal values too
hint: What is the minimum after you pop? When did you know it before? | What could you store together with every value?
"""
class MinStack:
    def __init__(self):
        self.stack = []

    def push(self, x):
        low = min(x, self.stack[-1][1]) if self.stack else x  #_ min(x, self.stack[-1][1])
        self.stack.append((x, low))  #: Push {x} together with the smallest value so far, {low}.

    def pop(self):
        x, low = self.stack.pop()  #: Pop {x}. {"The pair below still knows its own minimum, " + str(self.stack[-1][1]) + "." if self.stack else "The stack is empty."}

    def top(self):
        return self.stack[-1][0]  #_ self.stack[-1][0] #: The top value is {self.stack[-1][0]}.

    def get_min(self):
        return self.stack[-1][1]  #_ self.stack[-1][1] #: Read the minimum from the top pair: {self.stack[-1][1]}.

# view: row([v for v, _ in self.stack], label='value', top=len(self.stack) - 1), row([m for _, m in self.stack], label='min so far', top=len(self.stack) - 1)
# demo: s = MinStack()
# demo: s.push(5); s.push(7); s.push(2); s.push(4)
# demo: s.get_min(); s.pop(); s.pop()
# demo: s.get_min()
# test: s = MinStack(); s.push(-2); s.push(0); s.push(-3); s.get_min() == -3
# test: s = MinStack(); s.push(-2); s.push(0); s.push(-3); s.pop(); (s.top(), s.get_min()) == (0, -2)
# test: s = MinStack(); s.push(1); s.push(1); s.pop(); s.get_min() == 1

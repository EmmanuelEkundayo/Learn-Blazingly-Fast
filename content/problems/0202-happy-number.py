"""
202. Happy Number
level: easy
pattern: Math & Geometry
tags: math, hash-table, two-pointers
lessons: fast-slow-pointers, cycle-detection, hash-table-internals
task: Replace a number by the sum of the squares of its digits, again and again. It is happy if this ends at 1. Otherwise it runs in a circle forever. Decide which.
idea: The numbers soon become small, so they must repeat at some point. Remember every number; if one comes back before 1 appears, you are in a circle.
eli5: Follow signs from room to room. If you enter the room with a 1, you win. If you enter a room you have already seen, you are walking in circles.
time: O(log n)
space: O(log n)
brute: Stop after a large number of steps and hope. | not certain | O(1)
spot: Repeat a rule until something happens | Ends at a goal or in a circle
trap: Check for a repeat before storing the number | A fast and a slow pointer need no memory
hint: Can the numbers grow forever? Try 999. | How do you notice that you are going in a circle?
"""
def is_happy(n):
    seen = set()
    while n != 1:  #_ n != 1
        if n in seen:  #_ n in seen
            return False  #: {n} came up before. We are in a circle and will never reach 1.
        seen.add(n)
        digits = [int(d) for d in str(n)]
        n = sum(d * d for d in digits)  #_ d * d #: {" + ".join(f"{d}²" for d in digits)} = {n}.
    return True  #: We arrived at 1, so the number is happy.

# view: row(digits), row([*seen_in_order(seen, n)], label='numbers'), show(n=n)
# draw: order = []
# draw: def seen_in_order(seen, n):
# draw:     for x in (*[s for s in seen if s not in order], n):
# draw:         if x not in order:
# draw:             order.append(x)
# draw:     return order
# demo: is_happy(19)
# test: is_happy(19) is True
# test: is_happy(2) is False
# test: is_happy(1) is True
# test: is_happy(7) is True

"""
739. Daily Temperatures
level: medium
pattern: Stack
tags: array, monotonic-stack
lessons: monotonic-stack, next-greater-element
name: Monotonic stack
task: For each day in a list of temperatures, say how many days you have to wait for a warmer one. Write 0 if none follows.
idea: Keep the days that are still waiting on a stack. Their temperatures only go down, so a warm day answers waiting days from the top until it meets one that is at least as warm.
eli5: People queue until somebody taller arrives. A tall newcomer sends home everyone shorter who stands at the end of the line, and then joins the line.
time: O(n)
space: O(n)
brute: For each day, look ahead until a warmer one turns up. | O(n²) | O(1)
spot: You need the next larger or smaller element | Many elements wait for the same answer
trap: Store positions, because the answer is a distance | Use "strictly warmer": an equal temperature does not end the wait
hint: Which days are still without an answer when day i arrives? | In which order do their temperatures stand?
"""
def daily_temperatures(temps):
    wait = [0] * len(temps)
    stack = []  #: The stack will hold days that still wait for a warmer one.
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:  #_ temps[stack[-1]] < t
            day = stack.pop()
            wait[day] = i - day  #_ i - day #: {t}° is warmer than the {temps[day]}° of day {day}. That day waited {i - day} day{"s" if i - day > 1 else ""}.
        stack.append(i)  #: Day {i} with {t}° now waits itself.
    return wait

# view: bars(temps, i=i, seen=stack, done=[j for j, w in enumerate(wait) if w]), row([temps[j] for j in stack], label='waiting'), row(wait)
# demo: daily_temperatures([30, 27, 25, 28, 33, 31])
# test: daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73]) == [1, 1, 4, 2, 1, 1, 0, 0]
# test: daily_temperatures([30, 40, 50, 60]) == [1, 1, 1, 0]
# test: daily_temperatures([50, 50]) == [0, 0]

"""
70. Climbing Stairs
level: easy
pattern: 1-D DP
tags: dynamic-programming, math
lessons: memoization-vs-tabulation
task: A staircase has n steps. You can take one or two at a time. In how many different ways can you get to the top?
idea: The last move onto step n came from step n - 1 or from step n - 2. So the ways to n are the ways to those two steps added together.
eli5: To stand on step 10 you were on step 9 or step 8 a moment ago. Count the ways to each of those and add them.
time: O(n)
space: O(1)
brute: Try both moves from every step, recursively. | O(2ⁿ) | O(n)
spot: The last move has only a few possibilities | The same smaller question comes up again and again
trap: There is one way to climb zero steps: doing nothing | Plain recursion computes the same steps over and over
hint: From which steps can you reach step n in one move? | How many of the earlier answers do you have to remember?
"""
def climb_stairs(n):
    ways = [1, 1]  #: There is one way to stand on step 0 and one way to get to step 1.
    for step in range(2, n + 1):
        ways.append(ways[step - 1] + ways[step - 2])  #_ ways[step - 1] + ways[step - 2] #: Step {step} is reached from step {step - 1} ({ways[step - 1]} ways) or step {step - 2} ({ways[step - 2]} ways): {ways[step]}.
    return ways[n]  #_ ways[n]

# view: row(ways, step=step, seen=[step - 1, step - 2] if step else None), show(n=n)
# demo: climb_stairs(7)
# test: climb_stairs(2) == 2
# test: climb_stairs(3) == 3
# test: climb_stairs(1) == 1
# test: climb_stairs(20) == 10946

"""
735. Asteroid Collision
level: medium
pattern: Stack
tags: array, simulation
lessons: monotonic-stack
task: Each number is a rock in a row: its size is the number without sign, its direction the sign (plus is right, minus is left). When two rocks meet, the smaller one breaks; equal ones both break. What is left?
idea: Only a right-moving rock on top of the stack and a left-moving newcomer can meet. Let the newcomer fight the top until it breaks or nobody is in its way.
eli5: Bumper cars in a narrow lane: a car coming from the right only has to deal with the nearest car driving toward it, then with the one behind that.
time: O(n)
space: O(n)
brute: Look for a colliding pair, resolve it, and start again. | O(n²) | O(n)
spot: Neighbours cancel each other and the result meets the next neighbour | The newest survivor is the first one to be hit
trap: Rocks that move apart never meet: negative before positive is safe | When both have the same size, both must disappear
hint: Which directions must two neighbours have to crash? | After the newcomer wins, whom does it meet next?
"""
def asteroid_collision(rocks):
    stack = []
    for i, r in enumerate(rocks):
        alive = True
        while alive and r < 0 and stack and stack[-1] > 0:  #_ stack[-1] > 0
            if stack[-1] < -r:
                stack.pop()  #: {-r} flies left and breaks the smaller rock in its way.
            else:
                alive = False  #: {stack[-1]} flies right and {"is just as big, so both break" if stack[-1] == -r else f"is bigger, so the {-r} breaks"}.
                if stack[-1] == -r:  #_ stack[-1] == -r
                    stack.pop()
        if alive:
            stack.append(r)  #: Nothing is in the way of {abs(r)} flying {"right" if r > 0 else "left"}. It stays for now.
    return stack

# view: row(rocks, i=i), row(stack, label='still flying', top=len(stack) - 1)
# demo: asteroid_collision([8, 3, -5, 5, -5, -2])
# test: asteroid_collision([5, 10, -5]) == [5, 10]
# test: asteroid_collision([8, -8]) == []
# test: asteroid_collision([10, 2, -5]) == [10]
# test: asteroid_collision([-2, -1, 1, 2]) == [-2, -1, 1, 2]

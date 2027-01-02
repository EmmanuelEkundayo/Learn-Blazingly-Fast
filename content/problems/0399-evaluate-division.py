"""
399. Evaluate Division
level: medium
pattern: Weighted Graphs
tags: graph, breadth-first-search, union-find
lessons: breadth-first-search, dfs-graph, union-find
name: Multiply along the way
task: You know some quotients, such as a / b = 2 and b / c = 3. Work out others from them, such as a / c. If a question can't be answered, the result is -1.
idea: Every letter is a place, and every known quotient a road with a factor. The quotient of two letters is the product of the factors on any way between them.
eli5: One euro is 2 marbles, and one marble is 3 sweets. To swap euros for sweets, go by way of marbles and multiply.
time: O(questions · (letters + quotients))
space: O(letters + quotients)
brute: Keep combining known quotients until nothing new appears. | O(letters³) | O(letters²)
spot: Relations that can be chained | Exchange rates, units, proportions
trap: Going the other way means dividing: the road back has 1 / factor | A letter that never occurs has no answer, not even for x / x
hint: You know a / b and b / c. How do you get a / c? | Draw the letters as points and the quotients as arrows.
"""
from collections import deque

def calc_equation(equations, quotients, queries):
    roads = {}
    for (a, b), q in zip(equations, quotients):
        roads.setdefault(a, {})[b] = q
        roads.setdefault(b, {})[a] = 1 / q  #_ 1 / q
    def ratio(start, goal):
        if start not in roads or goal not in roads:
            return -1.0  #: {start if start not in roads else goal} never occurs, so {start} / {goal} can't be answered.
        worth, queue = {start: 1.0}, deque([start])  #: How much is one {start} in {goal}? Begin with {start} / {start} = 1.
        while queue:
            node = queue.popleft()
            if node == goal:
                return worth[node]  #: {goal} is reached: {start} / {goal} = {worth[node]:g}.
            for other, q in roads[node].items():
                if other not in worth:
                    worth[other] = worth[node] * q  #_ worth[node] * q #: {start} / {other} = {worth[node]:g} × {q:g} = {worth[other]:g}.
                    queue.append(other)  #_ queue.append(other)
        return -1.0  #: There is no way from {start} to {goal}.
    return [ratio(a, b) for a, b in queries]

# view: net(roads, [(a, b, q) for (a, b), q in zip(equations, quotients)], directed=True, hot=other or node or start, done=worth, caps={k: f'{v:g}' for k, v in worth.items()} if worth else None), show(start=start, goal=goal)
# demo: calc_equation([["a", "b"], ["b", "c"], ["d", "c"]], [2, 3, 6], [["a", "c"], ["c", "a"], ["a", "x"]])
# test: calc_equation([["a", "b"], ["b", "c"]], [2, 3], [["a", "c"], ["a", "e"], ["a", "a"], ["x", "x"]]) == [6, -1, 1, -1]
# test: [round(x, 3) for x in calc_equation([["a", "b"], ["b", "c"]], [2, 3], [["b", "a"], ["c", "a"]])] == [0.5, 0.167]
# test: calc_equation([["a", "b"], ["c", "d"]], [1, 1], [["a", "c"], ["b", "a"]]) == [-1, 1]

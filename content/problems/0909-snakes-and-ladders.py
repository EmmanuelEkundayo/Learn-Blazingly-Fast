"""
909. Snakes and Ladders
level: medium
pattern: Graphs
tags: matrix, breadth-first-search
lessons: breadth-first-search
name: Breadth first over the fields
task: On a board with n × n fields you start on field 1 and throw a die with six sides. Ladders and snakes carry you to another field at once. Return the fewest throws to reach the last field, or -1.
idea: Every throw takes you one step further in a graph of fields. Breadth-first search reaches each field with the fewest throws the first time it sees it.
eli5: Send out a whole team. After one throw, somebody stands on every field that can be reached, and so on. The first one on the last field wins.
time: O(n²)
space: O(n²)
brute: Try every sequence of throws. | O(6^throws) | O(throws)
spot: Fewest moves, and every move costs the same | Fields that forward you to others
trap: The numbers snake over the board: every second row runs backwards | Only one ladder or snake counts per throw
hint: First write the board as one list from field 1 to n². | Which fields can you reach from field x with one throw?
"""
from collections import deque

def snakes_and_ladders(board):
    jump, last = [-1], len(board) ** 2
    for i, line in enumerate(reversed(board)):
        jump += line if i % 2 == 0 else line[::-1]  #_ line[::-1]
    throws, queue = {1: 0}, deque([1])
    while queue:
        at = queue.popleft()
        if at == last:
            return throws[at]  #: Field {last} is reached with {throws[at]} throws.
        new = []
        for field in range(at + 1, min(at + 6, last) + 1):  #_ min(at + 6, last) + 1
            to = jump[field] if jump[field] > 0 else field  #_ jump[field] if jump[field] > 0 else field
            if to not in throws:
                throws[to] = throws[at] + 1  #_ throws[at] + 1
                queue.append(to)
                new.append(to)
        #: From field {at}, one throw leads to {", ".join(map(str, new)) if new else "nothing new"}.
    return -1

# draw: def cell(f, n):
# draw:     r, c = divmod(f - 1, n)
# draw:     return n - 1 - r, c if r % 2 == 0 else n - 1 - c
# draw: def fields(jump, n):
# draw:     table = [[None] * n for _ in range(n)]
# draw:     for f in range(1, n * n + 1):
# draw:         r, c = cell(f, n)
# draw:         table[r][c] = f'{f}→{jump[f]}' if jump[f] > 0 else f
# draw:     return table
# view: grid(fields(jump, len(board)), cols=[''] * len(board), rows=[''] * len(board), hot=cell(at, len(board)), seen=[cell(f, len(board)) for f in queue], done=[cell(f, len(board)) for f in throws]), show(throws=throws.get(at))
# demo: snakes_and_ladders([[-1, -1, -1, 6], [-1, -1, -1, -1], [-1, -1, -1, -1], [-1, 11, -1, -1]])
# test: snakes_and_ladders([[-1, -1, -1, -1, -1, -1], [-1, -1, -1, -1, -1, -1], [-1, -1, -1, -1, -1, -1], [-1, 35, -1, -1, 13, -1], [-1, -1, -1, -1, -1, -1], [-1, 15, -1, -1, -1, -1]]) == 4
# test: snakes_and_ladders([[-1, -1], [-1, 3]]) == 1
# test: snakes_and_ladders([[1, 1, -1], [1, 1, 1], [-1, 1, 1]]) == -1

"""
2013. Detect Squares
level: medium
pattern: Math & Geometry
tags: array, hash-table, design, geometry
lessons: hash-table-internals
name: The opposite corner
task: Points are added one after another, and the same point can come several times. For a given point, count the squares with sides parallel to the axes that it forms with three of the stored points.
idea: The corner diagonally opposite fixes the whole square. So go through all stored points that could be that corner, and look up the other two in a dictionary.
eli5: If you know two opposite corners of a picture frame, you know where the other two nails must be. Just check whether they are there.
time: O(points) per question, O(1) per addition
space: O(points)
brute: Try all groups of three stored points. | O(points³) | O(points)
spot: Two pieces of a shape determine the rest | Quick lookups of positions
trap: Points can appear several times, so multiply the counts | The opposite corner must not lie on the same row or column
hint: How many corners do you need to know to fix the square? | How do you recognise that two points can be opposite corners?
"""
class DetectSquares:
    def __init__(self):
        self.count = {}

    def add(self, p):
        p = tuple(p)
        self.count[p] = self.count.get(p, 0) + 1  #: Store the point {p}. It is there {self.count[p]} time{"s" if self.count[p] > 1 else ""}.

    def squares(self, q):
        x, y = q
        total = 0  #: How many squares have a corner at {tuple(q)}? Try every stored point as the opposite corner.
        for (a, b), n in self.count.items():
            if a != x and abs(a - x) == abs(b - y):  #_ abs(a - x) == abs(b - y)
                others = self.count.get((a, y), 0) * self.count.get((x, b), 0)  #_ self.count.get((x, b), 0)
                total += n * others  #_ n * others #: ({a}, {b}) can be opposite. The other corners are ({a}, {y}) and ({x}, {b}): {"both are there" if others else "at least one is missing"}. Squares so far: {total}.
        return total

# view: points([*self.count, *([tuple(q)] if q else [])], hot=len(self.count) if q else None, seen=corners([*self.count], x, y, a, b)[:1] if others is not None else None, lines=sides([*self.count, tuple(q)], x, y, a, b) if others else []), show(total=total)
# draw: def corners(pts, x, y, a, b):
# draw:     return [pts.index(c) for c in ((a, b), (a, y), (x, y), (x, b)) if c in pts]
# draw: def sides(pts, x, y, a, b):
# draw:     ring = corners(pts, x, y, a, b)
# draw:     return list(zip(ring, ring[1:] + ring[:1])) if len(ring) == 4 and a != x and abs(a - x) == abs(b - y) else []
# demo: d = DetectSquares(); [d.add(p) for p in [(3, 10), (11, 2), (3, 2), (7, 6)]]; d.squares((11, 10))
# test: d = DetectSquares(); [d.add(p) for p in [(3, 10), (11, 2), (3, 2)]]; d.squares((11, 10)) == 1
# test: d = DetectSquares(); [d.add(p) for p in [(3, 10), (11, 2), (3, 2), (11, 2)]]; d.squares((11, 10)) == 2
# test: d = DetectSquares(); d.add((1, 1)); d.squares((2, 2)) == 0

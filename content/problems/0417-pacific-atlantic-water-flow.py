"""
417. Pacific Atlantic Water Flow
level: medium
pattern: Graphs
tags: matrix, depth-first-search, breadth-first-search
lessons: dfs-graph, breadth-first-search
name: Search from the shores
task: Numbers in a grid are heights. The Pacific touches the top and left edge, the Atlantic the bottom and right edge. Rain flows to neighbours that are not higher. From which cells can it reach both oceans?
idea: Do not follow the rain down from every cell. Climb up from each ocean instead: from the shore to neighbours that are at least as high. Cells reached from both sides are the answer.
eli5: Two hikers start at two beaches and only walk uphill or level. The places where both have been are the places from which water could run to either beach.
time: O(cells)
space: O(cells)
brute: From every cell, search for a way down to both oceans. | O(cells²) | O(cells)
spot: "From which places can you reach X?" becomes easy when you start at X | Two searches whose results overlap
trap: In reverse the rule flips: the next cell must be at least as high | Corner cells touch both oceans
hint: Which cells obviously drain into the Pacific? | If water can flow from a to b, how do you walk when you start at b?
"""
def pacific_atlantic(heights):
    rows, cols = len(heights), len(heights[0])
    def climb(shore):
        reached, stack = set(shore), list(shore)
        while stack:
            r, c = stack.pop()
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= y < rows and 0 <= x < cols and (y, x) not in reached and heights[y][x] >= heights[r][c]:  #_ heights[y][x] >= heights[r][c]
                    reached.add((y, x))  #: From height {heights[r][c]} we can climb to ({y}, {x}) with height {heights[y][x]}. Its rain reaches this ocean.
                    stack.append((y, x))
        return reached

    pacific = climb([(0, c) for c in range(cols)] + [(r, 0) for r in range(1, rows)])
    stack = None  #: {len(pacific)} cells drain into the Pacific. Now climb from the Atlantic side.
    atlantic = climb([(rows - 1, c) for c in range(cols)] + [(r, cols - 1) for r in range(rows - 1)])  #_ (r, cols - 1)
    both = pacific & atlantic  #_ pacific & atlantic #: {len(both)} cells were reached from both sides.
    return [list(cell) for cell in sorted(both)]

# view: grid(heights, hot=(y, x) if y is not None else None, seen=reached or pacific, done=both)
# demo: pacific_atlantic([[1, 2, 2, 3], [3, 2, 3, 4], [2, 4, 5, 3], [6, 7, 1, 4]])
# test: pacific_atlantic([[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]]) == [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]]
# test: pacific_atlantic([[1]]) == [[0, 0]]
# test: pacific_atlantic([[1, 1], [1, 1]]) == [[0, 0], [0, 1], [1, 0], [1, 1]]

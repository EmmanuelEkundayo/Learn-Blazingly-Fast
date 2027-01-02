"""
733. Flood Fill
level: easy
pattern: Graphs
tags: matrix, depth-first-search
lessons: dfs-graph, breadth-first-search
task: Like the paint bucket in a drawing program: starting at one pixel, recolour it and all pixels of the same old colour that are connected to it.
idea: Walk from the start pixel to every neighbour that still has the old colour and recolour it on arrival. The new colour doubles as the mark for "already visited".
eli5: Spill paint on a tiled floor: it runs over all tiles of the same colour and stops at every other colour.
time: O(pixels)
space: O(pixels)
brute: Scan the whole picture again and again until no pixel changes. | O(pixels²) | O(1)
spot: A change spreads to connected equal cells | The change itself can serve as the visited mark
trap: If the new colour equals the old one, return at once, or the walk never ends | Remember the old colour before you overwrite the first pixel
hint: Which pixels may the paint reach from the current one? | How do you know that a pixel has been painted already?
"""
def flood_fill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:  #_ old == color
        return image
    stack = [(sr, sc)]  #: The start pixel has colour {old}. Everything connected to it with colour {old} will become {color}.
    while stack:
        r, c = stack.pop()
        if 0 <= r < len(image) and 0 <= c < len(image[0]) and image[r][c] == old:  #_ image[r][c] == old
            image[r][c] = color  #_ color #: Paint ({r}, {c}) and put its four neighbours on the list.
            stack += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]
    return image

# view: grid(image, hot=(r, c) if r is not None else (sr, sc), done=trail((r, c) if r is not None else None))
# demo: flood_fill([[1, 1, 1, 0], [1, 1, 0, 1], [1, 0, 1, 1]], 1, 1, 2)
# test: flood_fill([[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2) == [[2, 2, 2], [2, 2, 0], [2, 0, 1]]
# test: flood_fill([[0, 0], [0, 0]], 0, 0, 0) == [[0, 0], [0, 0]]
# test: flood_fill([[1]], 0, 0, 7) == [[7]]

"""
1466. Reorder Routes to Make All Paths Lead to the City Zero
level: medium
pattern: Graphs
tags: graph, tree, depth-first-search
lessons: dfs-graph, breadth-first-search
name: Walk away from the capital
task: Cities are joined by one-way roads, and if you ignore the directions there is exactly one way between any two. Turn around as few roads as possible, so that city 0 can be reached from everywhere.
idea: Walk from city 0 to all others, ignoring directions. Every road you walk along in its own direction leads away from 0, so it has to be turned.
eli5: Walk outwards from your home along every street. Each arrow that points the way you are walking points away from home. Turn it.
time: O(n)
space: O(n)
brute: For every city, search its way to 0 and count the wrong roads once. | O(n²) | O(n)
spot: A tree with directed edges | Every edge has exactly one right direction, seen from the root
trap: You must be able to walk against the direction of a road too | Don't walk back to where you came from
hint: Is there any choice about which roads have to be turned? | Store every road twice, and mark which entry is the real direction.
"""
def min_reorder(n, connections):
    roads = {city: [] for city in range(n)}
    for a, b in connections:
        roads[a].append((b, 1))  #_ (b, 1)
        roads[b].append((a, 0))  #_ (a, 0)
    turned, seen, stack = 0, {0}, [0]
    while stack:
        city = stack.pop()
        for other, away in roads[city]:
            if other not in seen:
                turned += away  #_ turned += away #: The road between {city} and {other} leads {"away from 0. Turn it" if away else "towards 0. Leave it"}.
                seen.add(other)
                stack.append(other)
    return turned

# view: net(n, connections, directed=True, hot=other, seen=city, done=seen), show(turned=turned)
# demo: min_reorder(6, [[0, 1], [1, 3], [2, 3], [4, 0], [4, 5]])
# test: min_reorder(6, [[0, 1], [1, 3], [2, 3], [4, 0], [4, 5]]) == 3
# test: min_reorder(5, [[1, 0], [1, 2], [3, 2], [3, 4]]) == 2
# test: min_reorder(3, [[1, 0], [2, 0]]) == 0

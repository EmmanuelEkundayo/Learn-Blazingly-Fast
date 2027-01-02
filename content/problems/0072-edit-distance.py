"""
72. Edit Distance
level: medium
pattern: 2-D DP
tags: string, dynamic-programming
lessons: edit-distance, longest-common-subsequence
task: Turn one word into another by inserting, deleting or replacing single letters. What is the smallest number of changes?
idea: Look at the last letters. If they match, nothing needs to be done. Otherwise the last change was an insertion, a deletion or a replacement, and each of them leads to a smaller problem you already solved.
eli5: A spelling checker asks: what is the cheapest last correction? Before that one, the words were a little shorter, and that answer is already in the table.
time: O(m · n)
space: O(m · n), or O(n) with one row
brute: Try all three changes at every place. | O(3ᵐ⁺ⁿ) | O(m + n)
spot: Measure how different two sequences are | Each step has a few possible actions
trap: Against an empty word you need as many changes as there are letters | On a match take the diagonal value without adding 1
hint: How many changes turn "abc" into an empty word? | Which three smaller problems are left after the last change?
"""
def min_distance(a, b):
    cost = [[i + j if i * j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]  #: Turning something into nothing, or nothing into something, costs one change per letter: the edges are known.
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                cost[i][j] = cost[i - 1][j - 1]  #_ cost[i - 1][j - 1] #: "{a[i - 1]}" equals "{b[j - 1]}": nothing to do here, the cost stays {cost[i][j]}.
            else:
                cost[i][j] = 1 + min(cost[i - 1][j], cost[i][j - 1], cost[i - 1][j - 1])  #_ cost[i - 1][j], cost[i][j - 1], cost[i - 1][j - 1] #: Delete ({cost[i - 1][j]}), insert ({cost[i][j - 1]}) or replace ({cost[i - 1][j - 1]})? The cheapest plus one: {cost[i][j]}.
    return cost[-1][-1]

# view: grid([[v if i is not None and (y, x) <= (i, j) or x * y == 0 else '' for x, v in enumerate(line)] for y, line in enumerate(cost)], rows=['', *a], cols=['', *b], hot=(i, j), via=[(i - 1, j - 1)] if i and a[i - 1] == b[j - 1] else [(i - 1, j), (i, j - 1), (i - 1, j - 1)] if i else None)
# demo: min_distance("horse", "ros")
# test: min_distance("horse", "ros") == 3
# test: min_distance("intention", "execution") == 5
# test: min_distance("", "abc") == 3
# test: min_distance("same", "same") == 0

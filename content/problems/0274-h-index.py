"""
274. H-Index
level: medium
pattern: Arrays & Hashing
tags: array, sorting, counting-sort
lessons: counting-sort, binary-search
name: Sort and count
task: For every paper of a researcher you know how often it was cited. Find the largest h for which at least h papers have h citations or more.
idea: Sort from most to least cited. As long as the paper at place h still has at least h citations, h papers are good enough.
eli5: Line up your towers from tallest to shortest. Count along until a tower is shorter than your count.
time: O(n log n)
space: O(n)
brute: For every h, count the papers with at least h citations. | O(n²) | O(1)
spot: "At least h items of at least size h" | The answer is between 0 and n
trap: The answer is a number of papers, not a number of citations | Places count from 1, positions in the list from 0
hint: After sorting, what do you know about all papers before the one you look at? | Compare the citations with the place in line.
"""
def h_index(citations):
    citations = sorted(citations, reverse=True)  #_ reverse=True #: Sort the papers, most cited first.
    h = 0
    for i, c in enumerate(citations):
        if c < i + 1:  #_ i + 1
            break  #: Paper number {i + 1} has only {c} citations. Too few, so h stays {h}.
        h = i + 1  #: Paper number {i + 1} has {c} citations. {"One paper has at least 1" if h == 1 else f"So {h} papers have at least {h}"}.
    return h  #_ h

# view: bars(citations, i=i, done=range(h or 0)), show(h=h)
# demo: h_index([3, 0, 6, 1, 5, 4, 4])
# test: h_index([3, 0, 6, 1, 5]) == 3
# test: h_index([1, 3, 1]) == 1
# test: h_index([0]) == 0
# test: h_index([10, 11, 12]) == 3

"""
433. Minimum Genetic Mutation
level: medium
pattern: Graphs
tags: string, breadth-first-search
lessons: breadth-first-search
name: Breadth first over the genes
task: A gene is a text of the letters A, C, G and T. One mutation changes one letter, and the result must be in a given bank. Return the fewest mutations from a start gene to an end gene, or -1.
idea: Two genes are neighbours if they differ in exactly one letter. Then the question is about the shortest way in a graph, and breadth-first search finds it.
eli5: You may only step on stones from the list, and only from one stone to a very similar one. Spread out from the start like a ripple until you touch the goal.
time: O(n² · length) for n genes in the bank
space: O(n)
brute: Try all orders of mutations. | O(n!) | O(n)
spot: Fewest changes, one at a time | Every stop on the way must be allowed
trap: The start gene need not be in the bank, but the end gene must | Remove a gene as soon as you reach it, or you visit it again
hint: When are two genes neighbours? | Which search finds the shortest way if all steps cost the same?
"""
from collections import deque

def min_mutation(start, end, bank):
    left, queue = set(bank), deque([(start, 0)])  #_ (start, 0)
    while queue:
        gene, steps = queue.popleft()
        if gene == end:
            return steps  #: {end} is reached after {steps} mutations.
        near = [g for g in sorted(left) if sum(a != b for a, b in zip(g, gene)) == 1]  #_ == 1
        for g in near:
            left.remove(g)  #_ left.remove(g)
            queue.append((g, steps + 1))
        #: {gene} is {steps} mutation{"s" * (steps != 1)} away from the start. One more leads to {" and ".join(near) or "nothing new"}.
    return -1

# view: net([start, *bank], [(a, b) for i, a in enumerate([start, *bank]) for b in bank[i:] if sum(x != y for x, y in zip(a, b)) == 1], hot=gene, seen=[g for g, _ in queue], done=[g for g in [start, *bank] if g not in left])
# demo: min_mutation("AAC", "GTG", ["AAG", "ATC", "ATG", "GTC", "GTG", "CAC"])
# test: min_mutation("AACCGGTT", "AACCGGTA", ["AACCGGTA"]) == 1
# test: min_mutation("AACCGGTT", "AAACGGTA", ["AACCGGTA", "AACCGCTA", "AAACGGTA"]) == 2
# test: min_mutation("AACCGGTT", "AACCGGTA", []) == -1
# test: min_mutation("AAAAACCC", "AACCCCCC", ["AAAACCCC", "AAACCCCC", "AACCCCCC"]) == 3

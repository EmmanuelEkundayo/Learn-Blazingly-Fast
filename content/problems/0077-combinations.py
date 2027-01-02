"""
77. Combinations
level: medium
pattern: Backtracking
tags: recursion, combinatorics
lessons: subset-sum, dfs-graph
task: Return all ways to choose k numbers from 1 to n. The order within a choice does not matter.
idea: Always choose in rising order, and no choice appears twice. So after x only larger numbers may follow. Take one, go on, put it back.
eli5: Pick two friends for a trip. Name them in alphabetical order, and you never count the same pair twice.
time: O(k · number of choices)
space: O(k) besides the answer
brute: Go through all 2ⁿ selections and keep those with k numbers. | O(n · 2ⁿ) | O(n)
spot: All choices of a fixed size | Order doesn't matter
trap: Save a copy of the current choice | Stop early: if too few numbers are left, there is no need to start
hint: How do you avoid getting both [1, 2] and [2, 1]? | You still need 2 numbers and n is 4. What is the largest number worth trying?
"""
def combine(n, k):
    out, chosen = [], []
    def extend(start):
        need = k - len(chosen)
        if need == 0:  #_ need == 0
            out.append(chosen[:])  #_ chosen[:] #: {chosen} is complete. Save it.
            return
        for x in range(start, n - need + 2):
            chosen.append(x)  #: Take {x}{f", and after it only numbers larger than {x}" if need > 1 else ""}.
            extend(x + 1)  #_ x + 1
            chosen.pop()  #_ chosen.pop()
    extend(1)
    return out

# view: row(range(1, n + 1), label='numbers', hot=x - 1, done=[c - 1 for c in chosen]), row(chosen), row(out)
# demo: combine(4, 2)
# test: combine(4, 2) == [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]
# test: combine(1, 1) == [[1]]
# test: len(combine(6, 3)) == 20

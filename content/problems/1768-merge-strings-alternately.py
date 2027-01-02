"""
1768. Merge Strings Alternately
level: easy
pattern: Two Pointers
tags: string
lessons: two-pointers, merge-linked-lists
task: Merge two words by taking one letter from each in turn, starting with the first word. When one runs out, add the rest of the other.
idea: Walk over both words with the same position. At each step take a letter from every word that is still long enough.
eli5: Close a zipper: one tooth from the left, one from the right. If one side is longer, its teeth are simply left over at the end.
time: O(n + m)
space: O(n + m)
brute: Keep two positions, and handle the leftovers in separate loops. | O(n + m) | O(n + m)
spot: Two lists are walked at the same pace | One of them may be longer
trap: Go on until the longer word ends | Don't read behind the end of the shorter word
hint: How many rounds are there? | A slice such as a[i:i+1] is simply empty behind the end.
"""
def merge_alternately(a, b):
    out = []
    for i in range(max(len(a), len(b))):  #_ max(len(a), len(b))
        out += a[i:i + 1]  #_ a[i:i + 1] #: {f'Take "{a[i]}" from the first word.' if i < len(a) else "The first word is used up."}
        out += b[i:i + 1]  #_ b[i:i + 1] #: {f'Take "{b[i]}" from the second word.' if i < len(b) else "The second word is used up."}
    return "".join(out)

# view: row(a, i=i), row(b, i=i), row(out)
# demo: merge_alternately("ace", "bdfgh")
# test: merge_alternately("abc", "pqr") == "apbqcr"
# test: merge_alternately("ab", "pqrs") == "apbqrs"
# test: merge_alternately("abcd", "pq") == "apbqcd"

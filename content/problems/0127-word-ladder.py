"""
127. Word Ladder
level: hard
pattern: Graphs
tags: breadth-first-search, string, hash-table
lessons: breadth-first-search
task: Change one word into another by replacing one letter at a time. Every word in between must be on a given list. How many words does the shortest such chain have, both ends included?
idea: Words are nodes, and two words are connected if they differ in one letter. A breadth-first search finds the shortest way without trying longer ones first.
eli5: Cross a river on stepping stones: each stone is a word, and you can only jump to stones that look almost the same. Explore all stones one jump away, then two jumps.
time: O(words · length · 26)
space: O(words · length)
brute: Try every chain of words with a depth-first search. | O(n!) | O(n)
spot: Smallest number of changes from a start to a goal | The graph is not given but can be generated
trap: Count the words of the chain, not the changes | Remove a word as soon as it is reached, so nobody reaches it again
hint: What are the nodes, and when are two connected? | Which search finds the fewest steps?
"""
from collections import deque

def ladder_length(begin, end, words):
    left = set(words)
    queue = deque([(begin, 1)])  #_ begin, 1
    while queue:
        word, steps = queue.popleft()
        if word == end:
            return steps  #: We have arrived at "{end}". The chain has {steps} words.
        for other in sorted(left):
            if sum(a != b for a, b in zip(word, other)) == 1:  #_ == 1
                queue.append((other, steps + 1))  #_ steps + 1
                left.remove(other)
        freed = None  #: From "{word}" ({steps}) one change leads to: {", ".join(w for w, s in queue if s == steps + 1) or "nothing new"}.
    return 0

# view: net([begin, *words], [(a, b) for i, a in enumerate([begin, *words]) for b in words[i:] if sum(x != y for x, y in zip(a, b)) == 1], hot=word, seen=[w for w, _ in queue], done=[w for w in [begin, *words] if w not in left and w not in [x for x, _ in queue]]), row([f'{w} {s}' for w, s in queue], label='queue')
# demo: ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"])
# test: ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]) == 5
# test: ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log"]) == 0
# test: ladder_length("a", "c", ["a", "b", "c"]) == 2

"""
2215. Find the Difference of Two Arrays
level: easy
pattern: Arrays & Hashing
tags: array, set
lessons: hash-table-internals
name: Two sets
task: Return which different numbers are only in the first list, and which are only in the second.
idea: Turn both lists into sets. Then every check "is it in the other one?" takes a single step.
eli5: Two children compare their stickers. Each one picks out those that the other doesn't have.
time: O(n + m)
space: O(n + m)
brute: For every number, search the whole other list. | O(n · m) | O(1)
spot: What is in one, but not in the other? | Duplicates don't matter
trap: A number that appears twice is listed only once | The result has two parts, one per direction
hint: Which structure answers "is x in it?" at once? | How do you get rid of duplicates?
"""
def find_difference(a, b):
    a, b = set(a), set(b)  #_ set(a), set(b) #: Turn both lists into sets, which removes duplicates.
    only_a, only_b = [], []
    for x in a:
        if x not in b:  #_ x not in b
            only_a.append(x)
        #: {x} is {"also" if x in b else "not"} in b{". Leave it out" if x in b else ", so it belongs to the first answer"}.
    for y in b:
        if y not in a:
            only_b.append(y)  #_ only_b.append(y)
        #: {y} is {"also" if y in a else "not"} in a{". Leave it out" if y in a else ", so it belongs to the second answer"}.
    return [only_a, only_b]

# view: bag(a, hot=x if y is None else None, seen=y), bag(b, hot=y, seen=x if y is None else None), row(only_a), row(only_b)
# demo: find_difference([1, 2, 3, 3], [2, 4, 6, 2])
# test: [sorted(x) for x in find_difference([1, 2, 3], [2, 4, 6])] == [[1, 3], [4, 6]]
# test: [sorted(x) for x in find_difference([1, 2, 3, 3], [1, 1, 2, 2])] == [[3], []]
# test: find_difference([], [5]) == [[], [5]]

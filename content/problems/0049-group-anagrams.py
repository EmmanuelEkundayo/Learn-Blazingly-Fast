"""
49. Group Anagrams
level: medium
pattern: Arrays & Hashing
tags: string, hash-table, sorting
lessons: hash-table-internals, chaining
task: Put the words of a list into groups so that the words in each group are anagrams of one another. The order of the groups and of the words inside them does not matter.
idea: Give every word a label that all its anagrams share, such as its letters in sorted order. Words with the same label land in the same bucket of a dictionary.
eli5: Sort laundry by colour: you do not compare each sock with every other sock, you look at its colour and drop it in the matching basket.
time: O(n · k log k) for n words of k letters
space: O(n · k)
brute: Compare every word with one word of every group made so far. | O(n² · k) | O(n · k)
spot: Things must be grouped by a property they share | You can compute a key that is equal exactly when two things belong together
trap: The key must be hashable: a string or tuple, not a list | With long words, a tuple of 26 letter counts is a cheaper key than sorting
hint: What could you compute from "eat" and "tea" that comes out the same? | Which data structure collects values under a key?
"""
def group_anagrams(words):
    groups = {}  #: No groups yet. Each one will be stored under its sorted letters.
    for i, word in enumerate(words):
        key = "".join(sorted(word))  #_ sorted(word) #: "{word}" sorted is "{key}". That is its label.
        groups.setdefault(key, []).append(word)  #_ append(word) #: Drop "{word}" in the group "{key}", which now holds {len(groups[key])}.
    return list(groups.values())

# view: row(words, i=i), bag(groups, hot=key), show(key=key)
# demo: group_anagrams(["eat", "tan", "tea", "ate", "nat", "bat"])
# test: sorted(map(sorted, group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))) == [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]
# test: group_anagrams([""]) == [[""]]
# test: group_anagrams(["a"]) == [["a"]]

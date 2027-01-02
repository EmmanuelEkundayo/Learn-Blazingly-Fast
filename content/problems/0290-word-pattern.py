"""
290. Word Pattern
level: easy
pattern: Arrays & Hashing
tags: string, hash-table
lessons: hash-table-internals
name: Two dictionaries
task: Decide whether a text follows a pattern such as "abba": each letter stands for exactly one word, and no two letters stand for the same word.
idea: Keep a dictionary in each direction: from letter to word and from word to letter. Any entry that disagrees with the next pair breaks the pattern.
eli5: At a dance, everybody has one fixed partner. If anyone shows up with somebody else, the rule is broken, and you have to ask both of them.
time: O(n)
space: O(n)
brute: Compare every two positions: equal letters need equal words, and the other way round. | O(n²) | O(1)
spot: A one-to-one relation between two things | "Follows the same pattern"
trap: One dictionary is not enough: "ab" and "dog dog" would pass | The number of letters and words must be equal
hint: What should happen for "ab" and "dog dog"? | Check both directions for every pair.
"""
def word_pattern(pattern, s):
    words = s.split()
    if len(pattern) != len(words):  #_ len(pattern) != len(words)
        return False
    word_of, letter_of = {}, {}
    for i, (c, w) in enumerate(zip(pattern, words)):
        new = c not in word_of
        if word_of.setdefault(c, w) != w or letter_of.setdefault(w, c) != c:  #_ letter_of.setdefault(w, c) != c
            return False  #: "{c}" stands for "{word_of[c]}" and "{w}" {"belongs to " + f'"{letter_of[w]}"' if w in letter_of else "is new"}. That does not fit.
        #: {f'New pair: "{c}" stands for "{w}".' if new else f'"{c}" stands for "{w}", as before.'}
    return True

# view: row(pattern, i=i), row(words, i=i), bag(word_of, hot=c), bag(letter_of, hot=w)
# demo: word_pattern("abbaca", "red blue blue red green blue")
# test: word_pattern("abba", "dog cat cat dog") is True
# test: word_pattern("abba", "dog cat cat fish") is False
# test: word_pattern("abba", "dog dog dog dog") is False
# test: word_pattern("aaa", "aa aa aa aa") is False

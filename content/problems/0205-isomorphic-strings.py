"""
205. Isomorphic Strings
level: easy
pattern: Arrays & Hashing
tags: string, hash-table
lessons: hash-table-internals
task: Decide whether the letters of one word can be swapped for other letters, always the same way, to get a second word. Two different letters may not turn into the same letter.
idea: The swap must work in both directions, so keep two dictionaries. Each new pair of letters must agree with what both of them already say.
eli5: It is a secret code. If "e" means "a" once, it must mean "a" every time, and no other letter may mean "a".
time: O(n)
space: O(1), limited by the alphabet
brute: For every pair of positions, check that both words agree on equal or different. | O(n²) | O(1)
spot: There must be a one-to-one match between two sets | A consistent renaming is asked for
trap: One dictionary is not enough: "badc" to "baba" looks fine in one direction | Compare stored partners, not only whether a letter was seen
hint: What would make the pair (e, a) impossible later on? | Which second question do you need to ask, looking from the other word?
"""
def is_isomorphic(s, t):
    there, back = {}, {}  #: One dictionary for each direction of the code.
    for i, (a, b) in enumerate(zip(s, t)):
        if there.get(a, b) != b or back.get(b, a) != a:  #_ back.get(b, a) != a
            return False  #: {a} → {b} clashes with {f"{a} → {there[a]}" if there.get(a, b) != b else f"{back[b]} → {b}"}. No consistent code exists.
        there[a] = b
        back[b] = a  #_ a #: {a} → {b} fits with everything so far. Note it in both directions.
    return True

# view: row(s, i=i), row(t, i=i), bag(there, hot=a), bag(back, hot=b)
# demo: is_isomorphic("paper", "titli")
# test: is_isomorphic("egg", "add") is True
# test: is_isomorphic("foo", "bar") is False
# test: is_isomorphic("badc", "baba") is False
# test: is_isomorphic("paper", "title") is True

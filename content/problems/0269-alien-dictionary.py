"""
269. Alien Dictionary
level: hard
pattern: Weighted Graphs
premium: yes
tags: topological-sort, string
lessons: topological-sort-kahns, cycle-detection-directed
name: Topological sort
task: A list of words is sorted by an unknown alphabet. Find an order of the letters that fits the list. Return an empty string if the list contradicts itself.
idea: Two neighbouring words reveal one fact: their first different letters are in the right order. Collect these facts as arrows and sort the letters so that every arrow points forward.
eli5: You find a dictionary in a strange language. Because "wrt" stands before "wrf", t must come before f. Enough such clues give you the alphabet.
time: O(total number of letters)
space: O(1) for a limited alphabet
brute: Try every order of the letters. | O(26!) | O(1)
spot: An order is hidden in comparisons | Partial facts have to be combined into one order
trap: Only the first difference counts, the rest of the words says nothing | A longer word before its own beginning, like "abc" before "ab", is a contradiction
hint: What does a pair of neighbouring words tell you? | You have facts of the form "a before b". Which algorithm produces an order from them?
"""
def alien_order(words):
    later = {ch: set() for w in words for ch in w}
    for one, two in zip(words, words[1:]):
        for a, b in zip(one, two):
            if a != b:
                later[a].add(b)  #_ later[a].add(b) #: "{one}" stands before "{two}". The first difference says: {a} comes before {b}.
                break  #_ break
        else:
            if len(one) > len(two):
                return ""
    a = b = None
    waits = {ch: sum(ch in s for s in later.values()) for ch in later}
    ready, order = [ch for ch in sorted(waits) if waits[ch] == 0], ""  #: Every clue is an arrow. Letters that nothing points at can come first: {", ".join(ready)}.
    while ready:
        ch = ready.pop()
        order += ch
        for other in sorted(later[ch]):
            waits[other] -= 1  #_ waits[other] -= 1
            if waits[other] == 0:
                ready.append(other)
        freed = None  #: Write {ch}: "{order}". {"Ready now: " + ", ".join(ready) + "." if ready else ""}
    return order if len(order) == len(later) else ""

# view: net(list(later), [(u, v) for u in later for v in sorted(later[u])], directed=True, layers=True, hot=[a, b] if a else ch, done=list(order or [])), row(words, hot=[words.index(one), words.index(two)] if a else None), row(order)
# demo: alien_order(["wrt", "wrf", "er", "ett", "rftt"])
# test: alien_order(["wrt", "wrf", "er", "ett", "rftt"]) == "wertf"
# test: alien_order(["z", "x", "z"]) == ""
# test: alien_order(["abc", "ab"]) == ""
# test: alien_order(["z", "x"]) == "zx"

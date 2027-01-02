"""
242. Valid Anagram
level: easy
pattern: Arrays & Hashing
tags: string, hash-table
lessons: hash-table-internals, counting-sort
task: Two words are given. Decide whether the second uses exactly the same letters as the first, the same number of times, in any order.
idea: Order does not matter, only how many of each letter there are. Count up for the first word and down for the second; an anagram leaves every counter at zero.
eli5: Tip both words out as letter tiles and pair the tiles off. If nothing is left over on either side, they were made from the same set.
time: O(n)
space: O(1) for 26 letters
brute: Sort both words and compare them. | O(n log n) | O(n)
spot: The order of the letters is irrelevant | The words "rearrange", "permutation" or "anagram" appear
trap: Compare the lengths first, or a shorter word that is contained in the longer one slips through | For Unicode text use a dictionary rather than an array of 26 counters
hint: What stays the same when you shuffle the letters of a word? | If you add 1 for every letter of one word, what should the other word do?
"""
def is_anagram(s, t):
    if len(s) != len(t):
        return False
    count = {}  #: Both words have {len(s)} letters, so it can work. Start with no counters.
    for i, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1  #_ count.get(ch, 0) + 1 #: First word: count {ch}. We now have {count[ch]} of it.
    for j, ch in enumerate(t):
        if count.get(ch, 0) == 0:  #_ 0
            return False  #: The second word wants another {ch}, but there is none left. Not an anagram.
        count[ch] -= 1  #: Second word: use up one {ch}. {count[ch]} left.
    return True  #: Every counter is back at zero, so the letters match exactly.

# view: row(s, i=i), row(t, j=j), bag(count, hot=ch)
# demo: is_anagram("team", "meat")
# test: is_anagram("anagram", "nagaram") is True
# test: is_anagram("rat", "car") is False
# test: is_anagram("a", "ab") is False
# test: is_anagram("aacc", "ccac") is False

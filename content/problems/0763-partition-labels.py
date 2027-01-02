"""
763. Partition Labels
level: medium
pattern: Greedy
tags: string, hash-table, two-pointers
lessons: hash-table-internals
task: Cut a text into as many pieces as possible so that no letter appears in more than one piece. Return the lengths of the pieces.
idea: A piece must reach at least to the last occurrence of each letter in it. Keep pushing that limit, and when you arrive at it, cut.
eli5: You may only close a box once the last item of every kind in it has been packed. Each new kind can push the moment further away.
time: O(n)
space: O(1) for 26 letters
brute: At each place, test whether any letter appears on both sides. | O(n²) | O(1)
spot: Equal items must stay together | The last occurrence sets a limit
trap: The limit can move while you walk, so do not cut at the last place of the first letter | Return lengths, not texts
hint: How far must the first piece reach at least? | What can change that while you walk through the piece?
"""
def partition_labels(s):
    last = {ch: i for i, ch in enumerate(s)}  #_ ch: i #: Note the last position of every letter.
    sizes, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])  #_ max(end, last[ch]) #: "{ch}" appears for the last time at {last[ch]}, so this piece reaches at least to {end}.
        if i == end:
            sizes.append(i - start + 1)  #_ i - start + 1 #: We are at {end}: nothing in this piece comes back later. Cut off "{s[start:i + 1]}".
            start = i + 1
    return sizes

# view: row(s, i=i, seen=range(start, end + 1), done=range(start or 0)), bag(last, hot=ch), row(sizes)
# demo: partition_labels("abacdedf")
# test: partition_labels("ababcbacadefegdehijhklij") == [9, 7, 8]
# test: partition_labels("eccbbbbdec") == [10]
# test: partition_labels("abc") == [1, 1, 1]

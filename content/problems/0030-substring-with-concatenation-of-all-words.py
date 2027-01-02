"""
30. Substring with Concatenation of All Words
level: hard
pattern: Sliding Window
tags: string, hash-table
lessons: sliding-window, hash-table-internals
name: A window that moves word by word
task: You get a text and some words of equal length. Find every position where all the words stand directly after each other, in any order.
idea: Cut the text into pieces as long as a word, and it becomes a list of words. Slide a window over that list and count. Do this once for each possible first cut.
eli5: Beads hang on a string in blocks of three. Read block by block, not bead by bead. Then start one bead later and read the blocks again.
time: O(n · w) for words of length w
space: O(number of words)
brute: From every position, tick off the words one by one. | O(n · words · w) | O(words)
spot: Pieces of fixed size in any order | The window always holds the same number of pieces
trap: Words can appear more than once in the list, so count them | One pass from position 0 misses matches that start in between
hint: If the words have 3 letters, which starting points can share one pass? | When a word is there too often, which end of the window helps?
"""
from collections import Counter

def find_substring(s, words):
    size, need, out = len(words[0]), Counter(words), []
    for offset in range(size):  #_ range(size)
        left, have = offset, Counter()
        for right in range(offset, len(s) - size + 1, size):
            word = s[right:right + size]
            have[word] += 1  #: Add "{word}" to the window. {"We need it" if need[word] >= have[word] else "That is too many" if word in need else "It is not on the list"}.
            while have[word] > need[word]:  #_ have[word] > need[word]
                have[s[left:left + size]] -= 1
                left += size  #_ left += size #: Drop "{s[left - size:left]}" on the left.
            if right + size - left == size * len(words):
                out.append(left)  #: All words are in the window. It starts at {left}.
    return out

# view: row(s, left=left, right=right, seen=range(left, right + size) if right is not None else None, hot=range(right, right + size) if right is not None else None), bag({w: n for w, n in have.items() if n}, label='have'), row(out)
# demo: find_substring("abcdxycdab", ["ab", "cd"])
# test: find_substring("barfoothefoobarman", ["foo", "bar"]) == [0, 9]
# test: find_substring("wordgoodgoodgoodbestword", ["word", "good", "best", "word"]) == []
# test: sorted(find_substring("barfoofoobarthefoobarman", ["bar", "foo", "the"])) == [6, 9, 12]
# test: find_substring("aaaa", ["a", "a"]) == [0, 1, 2]

"""
443. String Compression
level: medium
pattern: Two Pointers
tags: string, array, in-place
lessons: two-pointers
name: Read and write pointers
task: Replace every run of equal letters by the letter and its length, without the number if it is 1. Do it in place, and return the new length.
idea: One pointer reads a whole run and counts it, the other writes the short form. Writing never overtakes reading, because the short form is not longer than the run.
eli5: Instead of writing "ha ha ha ha", you write "4 × ha" on the same line. There is always enough room.
time: O(n)
space: O(1)
brute: Build a new text and copy it back. | O(n) | O(n)
spot: Runs of equal items | Change a list in place
trap: A run of 12 needs two places for its digits | Don't write a 1
hint: How do you find the end of a run? | Keep a separate position for writing.
"""
def compress(chars):
    write = read = 0
    while read < len(chars):
        c, start = chars[read], read
        while read < len(chars) and chars[read] == c:  #_ chars[read] == c
            read += 1
        count = read - start  #_ read - start #: Read a run: {count} × "{c}".
        for x in c + (str(count) if count > 1 else ""):  #_ str(count) if count > 1 else ""
            chars[write] = x  #: Write "{x}" at position {write}.
            write += 1
    return write

# view: row(chars, read=read, write=write, seen=range(start, read) if start is not None else None, done=range(write or 0))
# demo: compress(list("aabccccd"))
# test: a = list("aabbccc"); k = compress(a); "".join(a[:k]) == "a2b2c3"
# test: a = list("a"); k = compress(a); "".join(a[:k]) == "a"
# test: a = list("abbbbbbbbbbbb"); k = compress(a); "".join(a[:k]) == "ab12"

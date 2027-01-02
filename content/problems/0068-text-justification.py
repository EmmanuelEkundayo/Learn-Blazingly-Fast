"""
68. Text Justification
level: hard
pattern: Greedy
tags: string, simulation
lessons: two-pointers
name: Fill a line, then share the spaces
task: Arrange words in lines of a fixed width. Take as many words per line as fit, and spread the spaces as evenly as possible, more on the left. The last line is left-aligned.
idea: Collect words until the next one does not fit. Then hand out the missing spaces one at a time, going round and round over the gaps from left to right.
eli5: Deal cards: give one space to each gap in turn until none is left. The first gaps get one more if it doesn't come out even.
time: O(all letters)
space: O(width) besides the answer
brute: For every line, try all ways to spread the spaces. | O(very many) | O(width)
spot: Pack items in order until the next one does not fit | Share a remainder evenly from left to right
trap: Count one space per gap when you check whether a word fits | A line with a single word gets all its spaces on the right
hint: Word lengths plus gaps: how many gaps are there with the new word? | 7 spaces for 3 gaps: how does dealing cards share them?
"""
def full_justify(words, width):
    out, line, size = [], [], 0
    for word in words:
        if size + len(word) + len(line) > width:  #_ size + len(word) + len(line)
            spaces = width - size  #: "{word}" does not fit any more. This line has {spaces} spaces to share.
            for i in range(spaces):
                line[i % (len(line) - 1 or 1)] += " "  #_ i % (len(line) - 1 or 1)
            out.append("".join(line))  #: Deal the spaces to the gaps in turn. The line is finished.
            line, size = [], 0
        line.append(word)
        size += len(word)  #: Put "{word}" in the line. Its words have {size} letters so far.
    out.append(" ".join(line).ljust(width))  #_ .ljust(width) #: The last line is left-aligned and filled up with spaces.
    return out

# view: grid([list(x.ljust(width)) for x in out + ([' '.join(line)] if len(out) < 3 else [])], done=[(r, c) for r in range(len(out)) for c in range(width)]), show(size=size, width=width)
# demo: full_justify(["a", "tidy", "line", "has", "even", "gaps"], 10)
# test: full_justify(["This", "is", "an", "example", "of", "text", "justification."], 16) == ["This    is    an", "example  of text", "justification.  "]
# test: full_justify(["What", "must", "be", "acknowledgment", "shall", "be"], 16) == ["What   must   be", "acknowledgment  ", "shall be        "]
# test: full_justify(["a"], 3) == ["a  "]

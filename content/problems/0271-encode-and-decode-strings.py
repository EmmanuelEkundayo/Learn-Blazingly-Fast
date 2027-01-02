"""
271. Encode and Decode Strings
level: medium
pattern: Arrays & Hashing
premium: yes
tags: string, design
lessons: tcp-vs-udp
task: Write one function that turns a list of strings into a single string, and another that turns it back into the same list. The strings may contain any character at all.
idea: No separator is safe if the text can contain it. Write the length in front of each string instead, and the reader knows exactly how many characters to take without looking at them.
eli5: Instead of putting a fence between parcels, write on each parcel how long it is. The next parcel starts where that length ends, whatever is inside.
time: O(n)
space: O(n)
brute: Join with a rare separator and escape that separator inside the text. | O(n) | O(n)
spot: Data of any shape has to go through one flat stream | A delimiter could also occur in the data
trap: The separator after the number is needed: without it "12" + "3" is ambiguous | Jump over the text instead of searching it, or a "#" inside a string will fool you
hint: What breaks when you join with a comma? | What could you send first, so the reader needs no separator at the end?
"""
def encode(words):
    return "".join(f"{len(w)}#{w}" for w in words)  #_ len(w)

def decode(text):
    words, i = [], 0  #: The text starts with a length, so begin reading at 0.
    while i < len(text):
        j = text.index("#", i)
        size = int(text[i:j])  #: The number before # is {size}: the next {size} characters are the string.
        words.append(text[j + 1 : j + 1 + size])  #: Take them without looking inside: "{words[-1]}".
        i = j + 1 + size  #_ j + 1 + size #: Jump past it{". Another length starts here." if i < len(text) else ", and we are at the end."}
    return words

# view: row(text, i=i, seen=range(j + 1, min(j + 1 + size, len(text))) if j and j >= i else None, done=range(i)), row(words), show(size=size)
# demo: decode(encode(["be", "a#b", "", "ok"]))
# test: decode(encode(["hello", "world"])) == ["hello", "world"]
# test: decode(encode(["a#3", "", "12#"])) == ["a#3", "", "12#"]
# test: decode(encode([])) == []
# test: encode(["ab"]) == "2#ab"

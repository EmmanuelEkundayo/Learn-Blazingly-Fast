"""
394. Decode String
level: medium
pattern: Stack
tags: string, recursion
lessons: expression-evaluation
task: A text is packed as number[text], which means the text in the brackets repeats that many times. Packs may contain other packs. Unpack it.
idea: At an opening bracket, put aside what you have built so far together with the repeat number. At the closing bracket, take it back and append the finished piece that many times.
eli5: You are baking when the phone asks you to bake something smaller first. You put your bowl aside, finish the small thing, then add it to your bowl three times.
time: O(length of the result)
space: O(length of the result)
brute: Replace an innermost pack with its text and repeat until no bracket is left. | O(depth · result) | O(result)
spot: A structure contains smaller copies of itself | You must return to the work you were doing before
trap: Repeat numbers can have several digits | Reset the current text and number after an opening bracket
hint: What do you have to remember when a bracket opens? | When it closes, where does the finished piece go?
"""
def decode_string(s):
    stack, text, times = [], "", 0
    for i, ch in enumerate(s):
        if ch.isdigit():
            times = times * 10 + int(ch)  #_ times * 10 + int(ch) #: The next pack repeats {times} times.
        elif ch == "[":
            stack.append((text, times))  #: A pack opens. Put aside "{text}" and the {times}, then start with an empty text.
            text, times = "", 0
        elif ch == "]":
            before, n = stack.pop()
            text = before + text * n  #_ before + text * n #: The pack closes. Put its text behind "{before}" {n} times: "{text}".
        else:
            text += ch  #: Add "{ch}" to the current text.
    return text

# view: row(s, i=i, dim=range(i or 0)), row(stack, label='put aside'), show(text=text, times=times)
# demo: decode_string("2[a3[b]]c")
# test: decode_string("3[a]2[bc]") == "aaabcbc"
# test: decode_string("3[a2[c]]") == "accaccacc"
# test: decode_string("10[x]y") == "xxxxxxxxxxy"
# test: decode_string("abc") == "abc"

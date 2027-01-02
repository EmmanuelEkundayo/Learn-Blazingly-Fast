"""
58. Length of Last Word
level: easy
pattern: Two Pointers
tags: string
lessons: two-pointers
name: Walk from the end
task: A text consists of words and spaces. Return the length of its last word. There may be spaces after it.
idea: Nobody asked about the other words, so start at the end. Skip the spaces, then count until the next space.
eli5: To see how long the last wagon of a train is, walk to the end of the train, not to the front.
time: O(n)
space: O(1)
brute: Split the whole text into words and take the last one. | O(n) | O(n)
spot: Only the end of the text matters | The text may begin or end with spaces
trap: Skip the spaces at the end first | Stop at the start of the text if there is only one word
hint: Which end of the text should you start from? | Two loops: one over the spaces, one over the letters.
"""
def length_of_last_word(s):
    end = len(s) - 1
    while s[end] == " ":  #_ s[end] == " "
        end -= 1  #: A space after the last word. Step left to {end}.
    start = end  #: "{s[end]}" is the last letter of the last word.
    while start >= 0 and s[start] != " ":  #_ start >= 0
        start -= 1  #: {f'"{s[start + 1]}" belongs to the word.'} Step left to {start}.
    return end - start  #_ end - start #: start stands on the space before the word, so the length is {end} - {start} = {end - start}.

# view: row(s, start=start, end=end, done=range(start + 1, end + 1) if start is not None else None)
# demo: length_of_last_word("fly to mars  ")
# test: length_of_last_word("Hello World") == 5
# test: length_of_last_word("   fly me   to   the moon  ") == 4
# test: length_of_last_word("a") == 1

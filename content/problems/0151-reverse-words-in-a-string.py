"""
151. Reverse Words in a String
level: medium
pattern: Two Pointers
tags: string
lessons: two-pointers
task: Turn the order of the words in a text around. Between two words there should be exactly one space, and none at the ends.
idea: Cut the text into words, which also gets rid of extra spaces. Then swap the outer pair and move inward.
eli5: Children stand in a row. The first and the last swap places, then the second and the second to last, until they meet.
time: O(n)
space: O(n)
brute: Take the last word, put it at the end of a new text, and search for the next one. | O(n²) | O(n)
spot: Reverse the order, but not the words themselves | Spaces need tidying up at the same time
trap: split(" ") keeps empty words between double spaces, split() does not | Join with exactly one space
hint: What is left if you take away all the spaces? | Which two words can go to their final place right away?
"""
def reverse_words(s):
    words = s.split()  #_ s.split() #: Cut the text at its spaces. {len(words)} words are left.
    a, b = 0, len(words) - 1
    while a < b:  #_ a < b
        words[a], words[b] = words[b], words[a]  #_ words[b], words[a] #: Swap the outer pair: "{words[b]}" and "{words[a]}".
        a, b = a + 1, b - 1
    return " ".join(words)  #: {"The middle word stays where it is. " if a == b else "The pointers have crossed. "}Join the words with single spaces.

# view: row(words, a=a, b=b)
# demo: reverse_words("  today  the sky is very   blue ")
# test: reverse_words("the sky is blue") == "blue is sky the"
# test: reverse_words("  hello world  ") == "world hello"
# test: reverse_words("a good   example") == "example good a"

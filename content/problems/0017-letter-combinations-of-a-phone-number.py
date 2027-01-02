"""
17. Letter Combinations of a Phone Number
level: medium
pattern: Backtracking
tags: string, hash-table
lessons: dfs-graph, trie
task: On old phones every digit from 2 to 9 stands for three or four letters. Return all letter sequences a given number could mean.
idea: Each digit is one place to fill, with its letters as the choices. Go one digit deeper for each letter until every place is filled.
eli5: Getting dressed: pick one of three shirts, then one of three trousers. Every complete choice is an outfit.
time: O(n · 4ⁿ)
space: O(n)
brute: n nested loops, which only works for a fixed n. | O(4ⁿ) | O(n)
spot: One choice per position, all combinations wanted | The number of nested loops depends on the input
trap: Return an empty list for an empty number, not a list with an empty text | 7 and 9 have four letters
hint: How many results does "23" give? | What do you do after choosing a letter for the first digit?
"""
LETTERS = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}

def letter_combinations(digits):
    out = []
    def choose(i, text):
        if i == len(digits):
            out.append(text)  #: All digits are used: "{text}" is a result.
            return
        options = LETTERS[digits[i]]  #_ digits[i] #: Digit {digits[i]} offers {", ".join(options)}. So far we have "{text}".
        for ch in options:
            choose(i + 1, text + ch)  #_ i + 1, text + ch
    if digits:  #_ digits
        choose(0, "")
    return out

# view: row(digits, i=i), row(options), show(text=text), row(out)
# demo: letter_combinations("23")
# test: letter_combinations("23") == ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]
# test: letter_combinations("") == []
# test: len(letter_combinations("79")) == 16

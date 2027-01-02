"""
211. Design Add and Search Words Data Structure
level: medium
pattern: Tries
tags: trie, design, depth-first-search
lessons: trie, dfs-preorder
task: Store words and search for patterns in which a dot stands for any single letter.
idea: Ordinary letters follow one way down the tree of words. At a dot, try every child; the search succeeds if any of them leads to the end of a word.
eli5: You follow street signs, but one sign is unreadable. Then you have to try each street at that corner and see whether the rest of the directions fits.
time: O(length) without dots, up to O(all nodes) with them
space: O(total number of letters)
brute: Compare the pattern with every stored word. | O(words · length) | O(total letters)
spot: Words with wildcards | Only some positions branch, the others are fixed
trap: After the last letter, check the end mark rather than returning True | Stop as soon as one child succeeds
hint: How do you search for a word without a dot? | At a dot, which nodes can come next, and what do you need from them?
"""
class WordDictionary:
    def __init__(self):
        self.root = {}

    def add_word(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})  #_ setdefault(ch, {})
        node["end"] = True

    def search(self, pattern):
        def fits(node, i):
            if i == len(pattern):
                return "end" in node  #_ "end" in node #: The pattern is used up. {"A word ends here: found." if "end" in node else "No word ends here, so go back."}
            ch = pattern[i]
            if ch == ".":
                kids = [k for k in node if k != "end"]  #: The dot can be any letter. Here that means {" or ".join(kids) or "none at all"}.
                return any(fits(node[k], i + 1) for k in kids)  #_ i + 1
            if ch in node:
                return fits(node[ch], i + 1)  #: "{ch}" is here. Go down.
            return False  #: There is no "{ch}" below this node. Go back.
        return fits(self.root, 0)

# view: trie(self.root, hot=node), row(pattern, i=i)
# demo: w = WordDictionary()
# demo: w.add_word("bad"); w.add_word("dad"); w.add_word("mat")
# demo: w.search(".at")
# test: w = WordDictionary(); w.add_word("bad"); w.add_word("dad"); w.add_word("mad"); (w.search("pad"), w.search("bad"), w.search(".ad"), w.search("b..")) == (False, True, True, True)
# test: w = WordDictionary(); w.add_word("a"); (w.search("."), w.search(".."), w.search("")) == (True, False, False)
# test: w = WordDictionary(); w.add_word("ab"); w.search("a") is False

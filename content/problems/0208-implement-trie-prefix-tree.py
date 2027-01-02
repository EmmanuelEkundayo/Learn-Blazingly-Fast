"""
208. Implement Trie (Prefix Tree)
level: medium
pattern: Tries
slug: implement-trie-prefix-tree
tags: trie, design, string
lessons: trie
task: Build a structure that stores words and answers two questions: is this exact word stored, and does any stored word begin with these letters?
idea: Store words as ways down a tree, one letter per step. Words with the same beginning share that part of the way, and a mark says where a word ends.
eli5: A road with a junction for every letter. To look up "car" you drive c, a, r. If a road is missing, the word is not there; a flag at the junction says a word ends here.
time: O(length of the word) for every operation
space: O(total number of letters)
brute: Keep a list of words and compare with each of them. | O(words · length) | O(total letters)
spot: Questions about the beginnings of words | Many words are looked up letter by letter
trap: Reaching the end of the letters is not enough for a word; the end mark must be set | A set of words answers the first question but not the second
hint: What do "car" and "cat" have in common, and how often do you want to store it? | How do you tell a stored word from the mere beginning of one?
"""
class Node:
    def __init__(self):
        self.children = {}
        self.end = False

class Trie:
    def __init__(self):
        self.root = Node()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = Node()  #_ Node()
            node = node.children[ch]
        node.end = True  #_ True #: Insert "{word}": follow or build one node per letter and mark the last one.

    def walk(self, letters):
        node = self.root
        for ch in letters:
            if ch not in node.children:
                return None  #: Looking for "{letters}": there is no "{ch}" below this node. Nothing starts like that.
            node = node.children[ch]  #: Looking for "{letters}": go to "{ch}".
        return node

    def search(self, word):
        node = self.walk(word)
        return node is not None and node.end  #_ node.end #: {f'The way exists {"and a word ends here" if node.end else "but no word ends here"}' if node else "The way does not exist"}, so "{word}" is {"" if node and node.end else "not "}stored.

    def starts_with(self, prefix):
        return self.walk(prefix) is not None  #_ self.walk(prefix)

# view: trie(self.root, hot=node)
# demo: t = Trie()
# demo: t.insert("car"); t.insert("cat"); t.insert("dog"); t.insert("card")
# demo: t.search("ca")
# demo: t.starts_with("do")
# test: t = Trie(); t.insert("apple"); (t.search("apple"), t.search("app"), t.starts_with("app")) == (True, False, True)
# test: t = Trie(); t.insert("apple"); t.insert("app"); t.search("app") is True
# test: t = Trie(); t.insert("a"); (t.search("b"), t.starts_with("ab")) == (False, False)

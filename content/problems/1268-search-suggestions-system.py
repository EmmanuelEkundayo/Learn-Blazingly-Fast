"""
1268. Search Suggestions System
level: medium
pattern: Tries
tags: string, trie, autocomplete
lessons: trie, binary-search
name: Keep three suggestions per node
task: After every typed letter, suggest up to three products that begin with what was typed so far. If there are more, take the first three in alphabetical order.
idea: Insert the products in alphabetical order into a prefix tree, and let every node remember the first three words that pass through it. Typing is then just walking down.
eli5: At every fork of a forest path hangs a sign with the first three places you can reach from there. Walk, and read the signs.
time: O(all letters + n log n)
space: O(all letters)
brute: Search all products again after every letter. | O(n · length²) | O(1)
spot: Many questions about the beginnings of words | Answers can be prepared while building
trap: Sort first, or the three words in a node are the wrong ones | Once you leave the tree, all further lists are empty
hint: What should a node know so that you don't have to search below it? | In which order do you have to insert the words?
"""
class Node:
    def __init__(self):
        self.children, self.words, self.end = {}, [], False

def suggested_products(products, typed):
    root = Node()
    for word in sorted(products):  #_ sorted(products)
        node = root
        for c in word:
            node = node.children.setdefault(c, Node())
            if len(node.words) < 3:  #_ len(node.words) < 3
                node.words.append(word)
        node.end = True  #: Insert "{word}". Every node on its way remembers it, unless it already has three words.
    out, node = [], root
    for c in typed:
        node = node.children.get(c) if node else None  #_ node.children.get(c) if node else None
        out.append(node.words if node else [])  #: {f'Type "{c}" and walk down. This node suggests {", ".join(node.words)}.' if node else f'Type "{c}". No word goes on like this, so there is nothing to suggest.'}
    return out

# view: trie(root, hot=node if out is not None else None), row(out)
# demo: suggested_products(["max", "map", "mob", "mat", "math"], "matx")
# test: suggested_products(["mobile", "mouse", "moneypot", "monitor", "mousepad"], "mouse") == [["mobile", "moneypot", "monitor"], ["mobile", "moneypot", "monitor"], ["mouse", "mousepad"], ["mouse", "mousepad"], ["mouse", "mousepad"]]
# test: suggested_products(["havana"], "havx") == [["havana"], ["havana"], ["havana"], []]
# test: suggested_products(["bags", "baggage", "banner", "box", "cloths"], "bags") == [["baggage", "bags", "banner"], ["baggage", "bags", "banner"], ["baggage", "bags"], ["bags"]]

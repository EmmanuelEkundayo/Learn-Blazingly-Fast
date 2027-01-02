"""
146. LRU Cache
level: medium
pattern: Linked List
tags: design, hash-table, linked-list
lessons: lru-cache, doubly-linked-list, hash-table-internals
name: Dictionary plus doubly linked list
task: Build a store with room for a fixed number of entries. When it is full, a new entry pushes out the one that was not used for the longest time. Reading and writing both count as use and must take constant time.
idea: A dictionary finds an entry at once, a doubly linked list keeps the entries in order of use. Every use moves the entry to the end; the one at the front is the next to go.
eli5: A small desk with room for three books. Every book you touch goes on top of the pile. When a new one arrives, the book at the bottom has to leave.
time: O(1) for both operations
space: O(capacity)
brute: Keep a time stamp for every entry and search for the oldest. | O(n) per eviction | O(n)
spot: Fast lookup and a changing order are both required | "Least recently used", "most recent", "evict"
trap: Store the key in the node too, or you cannot delete it from the dictionary when it is pushed out | Updating an existing key counts as use
hint: Which structure finds an entry in O(1)? Which one moves an entry in O(1)? | What do two dummy nodes at both ends save you?
"""
class Node:
    def __init__(self, key=None, val=None):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity):
        self.capacity, self.nodes = capacity, {}
        self.old, self.new = Node(), Node()
        self.old.next, self.new.prev = self.new, self.old

    def unlink(self, node):
        node.prev.next, node.next.prev = node.next, node.prev  #_ node.next, node.prev

    def append(self, node):
        last = self.new.prev
        last.next = self.new.prev = node  #_ node
        node.prev, node.next = last, self.new

    def get(self, key):
        if key not in self.nodes:
            return -1  #: get({key}): not in the cache. Return -1.
        node = self.nodes[key]
        self.unlink(node)
        self.append(node)  #: get({key}): found {node.val}. It was just used, so it moves to the newest end.
        return node.val

    def put(self, key, val):
        if key in self.nodes:
            self.unlink(self.nodes[key])
        self.nodes[key] = Node(key, val)
        self.append(self.nodes[key])  #: put({key}, {val}): the new entry goes to the newest end{". That is one too many!" if len(self.nodes) > self.capacity else "."}
        if len(self.nodes) > self.capacity:
            oldest = self.old.next  #_ self.old.next
            self.unlink(oldest)
            del self.nodes[oldest.key]  #: The entry at the oldest end, key {oldest.key}, was unused for the longest time. Remove it.

# setup: def in_order(cache):
# setup:     out, node = [], cache.old.next
# setup:     while node is not cache.new:
# setup:         out.append(f"{node.key}: {node.val}")
# setup:         node = node.next
# setup:     return out
# view: row(in_order(self), label='oldest → newest', newest=len(in_order(self)) - 1), bag(list(self.nodes), label='dictionary', hot=key), show(capacity=self.capacity)
# demo: c = LRUCache(3)
# demo: c.put("a", 1); c.put("b", 2); c.put("c", 3)
# demo: c.get("a")
# demo: c.put("d", 4)
# demo: c.get("b")
# test: c = LRUCache(2); c.put(1, 1); c.put(2, 2); c.get(1); c.put(3, 3); (c.get(2), c.get(1), c.get(3)) == (-1, 1, 3)
# test: c = LRUCache(2); c.put(1, 1); c.put(1, 5); c.put(2, 2); (c.get(1), c.get(2)) == (5, 2)
# test: c = LRUCache(1); c.put(1, 1); c.put(2, 2); c.get(1) == -1

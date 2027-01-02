"""
138. Copy List with Random Pointer
level: medium
pattern: Linked List
tags: linked-list, hash-table
lessons: hash-table-internals, reverse-linked-list
name: Old node to new node
task: Every node of a linked list has a second arrow that can point to any node or to nothing. Make a complete copy that shares no node with the original.
idea: First copy all nodes without arrows and write down which copy belongs to which original. Then every arrow can be translated by looking up its target.
eli5: To copy a family photo with everyone pointing at someone, first draw all the people, then draw the arms. You cannot point at someone who is not drawn yet.
time: O(n)
space: O(n)
brute: For each random arrow, count the position of its target and walk there in the copy. | O(n²) | O(1)
spot: A structure with cross references must be duplicated | References can point forward to things that do not exist yet
trap: Map nodes, not values, because values can repeat | Use .get so that an arrow to nothing stays nothing
hint: Why can you not copy the random arrow right away? | What would you look up to find the copy of a node?
"""
def copy_list(head):
    twin = {}
    node = head
    while node:
        twin[node] = ListNode(node.val)  #_ ListNode(node.val)
        node = node.next
    node = head  #: Pass 1 made a copy of every node and remembered which copy belongs to which original. They have no arrows yet.
    while node:
        twin[node].next = twin.get(node.next)  #: The original {node.val} points to {node.next.val if node.next else "nothing"}, so its copy does the same.
        twin[node].random = twin.get(node.random)  #_ twin.get(node.random) #: Its blue random arrow goes to {node.random.val if node.random else "nothing"}. Translate that as well.
        node = node.next
    return twin.get(head)

# setup: def with_random(vals, to):
# setup:     head = linked(vals)
# setup:     nodes, n = [], head
# setup:     while n:
# setup:         nodes.append(n)
# setup:         n = n.next
# setup:     for n, t in zip(nodes, to):
# setup:         n.random = nodes[t] if t is not None else None
# setup:     return head
# setup: def picture(n):
# setup:     out = []
# setup:     while n:
# setup:         out.append((n.val, n.random.val if n.random else None))
# setup:         n = n.next
# setup:     return out
# view: chain(node=node, copy=twin.get(node))
# demo: copy_list(with_random([7, 13, 11, 10], [None, 0, 3, 1]))
# test: a = with_random([7, 13, 11, 10, 1], [None, 0, 4, 2, 0]); b = copy_list(a); picture(b) == picture(a) and a is not b and a.next is not b.next
# test: a = with_random([1, 2], [1, 1]); b = copy_list(a); b.random is b.next and b.random is not a.random
# test: copy_list(None) is None

"""
846. Hand of Straights
level: medium
pattern: Greedy
tags: array, hash-table, sorting
lessons: hash-table-internals, heap-operations
task: Can a hand of cards be divided completely into groups of a given size, each made of consecutive numbers?
idea: The smallest card left has no choice: it must be the beginning of a group. Build that group, remove its cards, and repeat.
eli5: Laying out runs in a card game: the lowest card can never be in the middle of a run, so start one with it.
time: O(n log n)
space: O(n)
brute: Try all ways to form groups. | exponential | O(n)
spot: The smallest or largest item has just one option | Items are used up by counting
trap: If the number of cards is not a multiple of the group size, stop right away | Check that every following card is still available
hint: In which group, and at which place, must the smallest card be? | What do you need if the group starts at 3 and has size 4?
"""
def is_n_straight(hand, size):
    if len(hand) % size:  #_ len(hand) % size
        return False
    count = {}
    for card in sorted(hand):
        count[card] = count.get(card, 0) + 1
    groups = []
    for card in count:
        while count[card]:
            group = list(range(card, card + size))  #_ card, card + size
            for c in group:
                if not count.get(c, 0):  #_ count.get(c, 0)
                    return False  #: {card} is the smallest card left, so it must start {group}. But there is no {c} any more.
                count[c] -= 1
            groups.append(group)  #: {card} is the smallest card left, so it must start a group: {group}.
    return True

# view: bag(count, hot=card), row(groups)
# demo: is_n_straight([1, 2, 3, 6, 2, 3, 4, 7, 8, 9, 9, 10], 3)
# test: is_n_straight([1, 2, 3, 6, 2, 3, 4, 7, 8], 3) is True
# test: is_n_straight([1, 2, 3, 4, 5], 4) is False
# test: is_n_straight([1, 1, 2, 2, 3, 3], 3) is True
# test: is_n_straight([1, 2, 4], 3) is False

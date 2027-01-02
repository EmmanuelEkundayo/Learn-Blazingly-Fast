"""
380. Insert Delete GetRandom O(1)
level: medium
pattern: Arrays & Hashing
tags: hash-table, design, randomized
lessons: hash-table-internals
slug: insert-delete-getrandom-o1
name: List plus dictionary
task: Build a collection without duplicates that can add a number, remove a number and return a random one, each in constant time.
idea: A list can pick at random, a dictionary can find. Keep both: the dictionary knows each number's position in the list. To remove a number, put the last one in its place.
eli5: Numbered chairs in a row. When someone leaves the middle, the person on the last chair moves there, so there is never a gap.
time: O(1) for each operation
space: O(n)
brute: Keep only a list, and search it for every insert and remove. | O(n) per call | O(n)
spot: Random choice with equal chances needs a list without gaps | Fast lookup and fast random access at once
trap: Update the position of the moved number too | The number to remove may itself be the last one
hint: Which structure lets you pick position 0 to n - 1 at random? | How do you fill a gap in a list without shifting everything?
"""
import random

class RandomizedSet:
    def __init__(self):
        self.items, self.place = [], {}

    def insert(self, x):
        if x in self.place:
            return False  #: {x} is already there. Nothing changes.
        self.place[x] = len(self.items)  #_ len(self.items)
        self.items.append(x)  #: {x} goes to the end, and place remembers position {self.place[x]}.
        return True

    def remove(self, x):
        if x not in self.place:
            return False  #: {x} is not there.
        i, last = self.place[x], self.items[-1]  #: Remove {x}. It sits at position {i}{f", and {last} is the last number" if last != x else ", and it is the last number itself"}.
        self.items[i], self.place[last] = last, i  #_ last, i #: {f"{last} moves to position {i}" if last != x else "It takes its own place, so nothing else moves"}.
        self.items.pop()  #_ self.items.pop()
        del self.place[x]  #: The end of the list and the entry of {x} are deleted. No gap is left.
        return True

    def get_random(self):
        return random.choice(self.items)  #: Every position is filled, so each number has the same chance.

# view: row(self.items, i=i), bag(self.place, hot=x)
# demo: s = RandomizedSet()
# demo: [s.insert(5), s.insert(8), s.insert(3), s.insert(8), s.remove(5), s.remove(8)]
# test: s = RandomizedSet(); [s.insert(1), s.remove(2), s.insert(2), s.remove(1), s.insert(2), s.get_random()] == [True, False, True, True, False, 2]
# test: s = RandomizedSet(); [s.insert(x) for x in range(5)]; s.remove(0); s.remove(4); {s.get_random() for _ in range(300)} == {1, 2, 3}
# test: s = RandomizedSet(); s.insert(7); s.remove(7); s.insert(7) and s.get_random() == 7

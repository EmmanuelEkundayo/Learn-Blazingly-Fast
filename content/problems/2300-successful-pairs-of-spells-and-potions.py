"""
2300. Successful Pairs of Spells and Potions
level: medium
pattern: Binary Search
tags: array, sorting
lessons: binary-search
name: Sort, then find the first strong enough one
task: A spell and a potion work together if their strengths multiply to at least a given number. For each spell, count the potions that work with it.
idea: Sort the potions. If one is strong enough, all stronger ones are too. So find the first one that works, and the rest follow from its position.
eli5: Line up keys by size. If a key of this size opens the door, all larger ones do as well. So you only look for the smallest one that fits.
time: O((n + m) log m)
space: O(m) for the sorted copy
brute: Multiply every spell with every potion. | O(n · m) | O(1)
spot: From some point on, everything works | Many questions about the same list
trap: Count from the first match to the end | If no potion is strong enough, the answer is 0
hint: What do you know if a potion is strong enough, once they are sorted? | You look for a border, not for an exact value.
"""
def successful_pairs(spells, potions, success):
    potions, out = sorted(potions), []  #_ sorted(potions)
    for i, spell in enumerate(spells):
        low, high = 0, len(potions)
        while low < high:
            mid = (low + high) // 2
            if spell * potions[mid] >= success:  #_ >= success
                high = mid  #_ high = mid #: {spell} × {potions[mid]} = {spell * potions[mid]} is enough. The first match is here or further left.
            else:
                low = mid + 1  #_ mid + 1 #: {spell} × {potions[mid]} = {spell * potions[mid]} is too little. Look further right.
        out.append(len(potions) - low)  #: {f"From position {low} on, all {out[-1]} potions work" if out[-1] else "No potion is strong enough"} with spell {spell}.
    return out

# view: row(spells, i=i), row(potions, low=low, high=high, done=range(low, len(potions)) if low == high else None, hot=mid if low != high else None), row(out), show(success=success)
# demo: successful_pairs([5, 1, 3], [1, 2, 3, 4, 5], 7)
# test: successful_pairs([5, 1, 3], [1, 2, 3, 4, 5], 7) == [4, 0, 3]
# test: successful_pairs([3, 1, 2], [8, 5, 8], 16) == [2, 0, 2]
# test: successful_pairs([10], [1], 10) == [1]

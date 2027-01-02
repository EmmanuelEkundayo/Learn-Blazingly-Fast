"""
767. Reorganize String
level: medium
pattern: Heaps
tags: heap, greedy, string
lessons: priority-queue, heap-operations
task: Rearrange the letters of a word so that no two equal letters stand next to each other. Return an empty string if that is impossible.
idea: Always place the letter with the most copies left, except the one you have just used. Holding that one back for a single round keeps equal letters apart.
eli5: Seat guests so that no two from the same family sit together: always take someone from the largest family still waiting, just not from the one you seated last.
time: O(n log k) for k different letters
space: O(k)
brute: Try all orders of the letters. | O(n!) | O(n)
spot: Equal items must not be neighbours | The most frequent item is the dangerous one
trap: It is impossible if one letter makes up more than half of the word, rounded up | Push the held letter back only after the next one was placed
hint: Which letter causes the most trouble if you leave it for the end? | How do you avoid using the same letter twice in a row?
"""
from heapq import heapify, heappush, heappop
from collections import Counter

def reorganize(s):
    ready = [(-c, ch) for ch, c in Counter(s).items()]
    heapify(ready)  #: Count the letters: {", ".join(f"{ch}×{-c}" for c, ch in sorted(ready))}.
    out, held = "", None
    while ready:
        left, ch = heappop(ready)
        out += ch  #: Place {ch}, the most frequent letter that is allowed now: "{out}".
        if held:
            heappush(ready, held)  #_ held
        held = (left + 1, ch) if left + 1 else None  #_ left + 1, ch #: {f"Hold {ch} back for one round, {-left - 1} left." if held else f"{ch} is used up."}
    return out if len(out) == len(s) else ""  #_ len(out) == len(s)

# view: row([f'{ch}×{-c}' for c, ch in sorted(ready)], label='ready'), show(held=held[1] if held else None), row(out)
# demo: reorganize("aabac")
# test: reorganize("aab") == "aba"
# test: reorganize("aaab") == ""
# test: r = reorganize("vvvlo"); sorted(r) == sorted("vvvlo") and all(a != b for a, b in zip(r, r[1:]))
# test: reorganize("z") == "z"

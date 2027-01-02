"""
875. Koko Eating Bananas
level: medium
pattern: Binary Search
tags: array
lessons: binary-search
name: Binary search on the answer
task: Koko has piles of bananas and h hours. Each hour Koko picks one pile and eats up to k bananas from it. Find the smallest k with which every pile is gone in time.
idea: If speed k is fast enough, every higher speed is too. So the possible speeds split into "too slow" and "fine", and binary search finds the border between them.
eli5: You look for the lowest gear that still gets you up the hill. Try the middle gear: if it works, try lower ones, otherwise higher ones.
time: O(n log m) for n piles, the largest with m bananas
space: O(1)
brute: Try speed 1, 2, 3 and so on. | O(n · m) | O(1)
spot: "Find the smallest value with which something still works" | Checking one value is easy, and the answers flip only once
trap: Round up: 7 bananas at speed 3 take 3 hours | When a speed works it may be the answer, so keep it in the range
hint: Can you tell whether one given speed is enough? | If speed 6 works, what do you know about 7? If 4 fails, what about 3?
"""
def min_eating_speed(piles, h):
    low, high = 1, max(piles)  #_ max(piles) #: The speed lies between 1 and {max(piles)}, the largest pile. Faster than that gains nothing.
    while low < high:
        speed = (low + high) // 2
        hours = sum((p + speed - 1) // speed for p in piles)  #_ (p + speed - 1) // speed #: At speed {speed} the piles take {" + ".join(str((p + speed - 1) // speed) for p in piles)} = {hours} hours. Allowed: {h}.
        if hours <= h:
            high = speed  #_ speed #: That is fast enough, but a slower speed might do too.
        else:
            low = speed + 1  #: Too slow. Everything up to {speed} is out.
    return low  #: Low and high meet at {low}, the slowest speed that works.

# view: bars(piles), row(range(1, max(piles) + 1), label='speed', low=low - 1, speed=speed - 1 if speed else None, high=high - 1, dim=[j for j in range(max(piles)) if j < low - 1 or j > high - 1]), show(h=h, hours=hours)
# demo: min_eating_speed([3, 6, 7, 11], 8)
# test: min_eating_speed([3, 6, 7, 11], 8) == 4
# test: min_eating_speed([30, 11, 23, 4, 20], 5) == 30
# test: min_eating_speed([30, 11, 23, 4, 20], 6) == 23
# test: min_eating_speed([1], 5) == 1

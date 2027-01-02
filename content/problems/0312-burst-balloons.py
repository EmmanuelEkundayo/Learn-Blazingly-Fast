"""
312. Burst Balloons
level: hard
pattern: 2-D DP
tags: dynamic-programming, array
lessons: interval-dp, matrix-chain-multiplication
name: Which one bursts last?
task: Balloons in a row carry numbers. Bursting one earns its number times those of its current neighbours (1 beyond the ends). Burst all of them in the best order. How much can you earn?
idea: Think backwards. If a balloon is the last to burst in a stretch, its neighbours at that moment are the borders of the stretch, and the two sides are independent.
eli5: Instead of asking which balloon to pop first, ask which one you leave until the end. Then both sides can be dealt with on their own.
time: O(n³)
space: O(n²)
brute: Try every order. | O(n!) | O(n)
spot: Removing something changes the neighbours | The last action splits the problem cleanly, the first does not
trap: Add a 1 at both ends of the list | Solve short stretches before long ones
hint: Why are the two sides not independent after the first balloon is gone? | What are the neighbours of the balloon that bursts last between two fixed borders?
"""
def max_coins(nums):
    a = [1, *nums, 1]  #_ 1, *nums, 1 #: Put a 1 at both ends. earn[l][r] is the best for everything strictly between l and r.
    n = len(a)
    earn = [[0] * n for _ in range(n)]
    for gap in range(2, n):
        for l in range(n - gap):
            r = l + gap  #_ l + gap
            earn[l][r], last = max((earn[l][k] + a[l] * a[k] * a[r] + earn[k][r], k) for k in range(l + 1, r))  #_ a[l] * a[k] * a[r] #: Between {l} and {r}, leave {a[last]} for last: {earn[l][last]} + {a[l]}·{a[last]}·{a[r]} + {earn[last][r]} = {earn[l][r]}.
    return earn[0][-1]

# view: row(a, label='', l=l, last=last, r=r), grid([[v if x - y > 1 and v else '' for x, v in enumerate(line)] for y, line in enumerate(earn)], hot=(l, r), via=[(l, last), (last, r)] if last else None, corner='l \\ r')
# demo: max_coins([3, 1, 5, 8])
# test: max_coins([3, 1, 5, 8]) == 167
# test: max_coins([1, 5]) == 10
# test: max_coins([7]) == 7

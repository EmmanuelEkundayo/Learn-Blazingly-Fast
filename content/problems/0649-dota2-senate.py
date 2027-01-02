"""
649. Dota2 Senate
level: medium
pattern: Greedy
tags: string, queue
lessons: deque
name: Two queues
task: Senators of the parties R (Radiant) and D (Dire) vote in order, round after round. Each can ban one senator for good. A party wins when nobody else is left to vote. Who wins if all play as well as they can?
idea: The best move is to ban the next opponent in line, before they can act. Compare the first of both parties: the earlier one bans the other and queues up again for the next round.
eli5: In a game of elimination, you always knock out the opponent whose turn comes next, because they are the nearest danger.
time: O(n)
space: O(n)
brute: Play all rounds on the text and search for the next opponent each time. | O(n²) | O(n)
spot: Everybody acts in a fixed order, in rounds | The nearest danger first
trap: Whoever acted comes back in the next round, so add n to the position | A banned senator never votes again
hint: Whom would you ban if it were your turn? | How can you express "again in the next round" with positions?
"""
from collections import deque

def predict_party_victory(senate):
    n = len(senate)
    r = deque(i for i, c in enumerate(senate) if c == "R")
    d = deque(i for i, c in enumerate(senate) if c == "D")
    while r and d:  #_ r and d
        a, b = r.popleft(), d.popleft()
        if a < b:  #_ a < b
            r.append(a + n)  #_ a + n #: R at position {a} comes before D at {b}. R bans that D and votes again at {a + n}.
        else:
            d.append(b + n)  #: D at position {b} comes before R at {a}. D bans that R and votes again at {b + n}.
    return "Radiant" if r else "Dire"  #: Only {"R" if r else "D"} is left. {"Radiant" if r else "Dire"} wins.

# view: row(senate, r=a % n if a is not None else None, d=b % n if a is not None else None, dim=[i for i in range(n) if i not in [x % n for x in [*(r or []), *(d or [])]]]), row(r), row(d)
# demo: predict_party_victory("RDDRD")
# test: predict_party_victory("RD") == "Radiant"
# test: predict_party_victory("RDD") == "Dire"
# test: predict_party_victory("DDRRR") == "Dire"
# test: predict_party_victory("R") == "Radiant"

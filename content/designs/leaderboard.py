"""
Leaderboard
level: medium
group: Data & compute
tags: gaming, redis, sorted-set, ranking
lessons: redis-caching-patterns, database-query-caching, heap-operations
related: news-feed, stock-exchange, ad-click-counter
task: Show the best ten players of a game with 25 million players, and tell everybody their own rank right after each match.
idea: Keep the scores sorted all the time instead of sorting when somebody asks. A sorted set updates a score and finds a rank in a few steps, even with millions of players.
eli5: Trophies stand on a shelf in order of size. If yours grows, you move it a little to the left, and you see your place without comparing all the others.
time: Under 10 ms for a rank
space: 2.5 GB in memory
must: The top ten | Your own rank and your neighbours | A new board every month
should: Visible right after the match | Nobody can send false scores | No data lost
math: Matches | 5 M players × 10 a day ÷ 86,400 seconds | ≈ 580/s
math: Peak | 580/s × 5 | 2,900/s
math: Memory | 25 M players × 100 bytes | 2.5 GB
math: Halving 25 M until one is left | 25 M ÷ 2 ^ 25 | ≈ 0.75, so 25 steps are enough
api: POST /scores { match, player, points } | Only called by game servers, never by the app
api: GET /top?limit=10 | The best players
api: GET /players/{id}/rank | Rank, and four players above and below
store: board:2027-01 | player → points, always sorted | A sorted set in Redis, one per month
store: matches | match, player, points, time | In a database. The board can be rebuilt from it
deep: Why not in SQL? | The rank is "how many have more points?". With an index the database still has to count all of them. For someone in the middle that is 12 million rows each time.
deep: The sorted set | A hash table knows each player's points. A skip list holds everybody in order and remembers how many it jumps over. So a rank takes about 25 steps.
deep: Equal points | Who was there first should be ahead. Add a tiny part to the points that gets smaller over time, and the order is clear.
deep: When one machine isn't enough | Divide by points, not by player: 0–999 here, 1,000–1,999 there. The top ten are then on one machine, and a rank is the place there plus the number in the machines above.
choice: Store | Sorted set in memory | ORDER BY in SQL | Both update and rank in milliseconds
choice: Who reports points | The game server | The player's app | Anything that runs on the player's device can be faked
choice: Ranks far down | Rough: "top 20 %" | Exact | Nobody needs the difference between 8,123,001 and 8,123,002
ask: Redis loses its memory. | Rebuild the board from the matches. A copy on a second machine makes that a rare case.
ask: How do you show a board of friends? | Get the points of 200 friends and sort them. That is small enough to do on request.
ask: What if the same match is reported twice? | Store the match with its id first. If it is already there, don't add any points.
spot: The best ten | My rank among millions | Values change all the time
trap: Counting everybody who is better for each request | Accepting scores from the app | Mixing players with the same points at random
hint: The list is sorted upwards. bisect_right tells you how many have at most these points. | All who come after that position have more points. Your rank is one more than their number.
prompt: Update points and find ranks. Fill in the blanks so every test passes.
node: smartphone:Player@0,1.3
node: server:Game server@1.2,1.3
node: database:Matches@1.2,2.8
node: trophy:Board|sorted set@2.6,1.3
node: server:Ranks API@2.6,0
step: 0>1=plays_a_match 1=won:_+30 :: The match runs on the game server, and that is also where the points are decided.
step: 1>2=match_9:_+30 +2 :: First the result is saved, so that it can't get lost and can't count twice.
step: 1>3=Mia_+30 3=Mia:_1,240_→_1,270 *3 :: The board moves Mia up. It was sorted before and is sorted again after about 25 steps.
step: 0>4=my_rank? 4>3 3~4=4,812 4~0 0=4,812 +0 :: The place in a sorted set is known at once. Nobody has to be counted.
step: 0>4=top_ten? 4>3=first_10 3~4 4~0 +0 :: The best ten are simply the beginning of the list.
step: 3=February_starts_empty +3 2=January_stays :: On the first of the month a new board begins. The old one stays as an archive.
"""
from bisect import bisect_left, bisect_right, insort

class Leaderboard:
    def __init__(self):
        self.points, self.sorted = {}, []

    def add(self, player, n):
        old = self.points.get(player)
        if old is not None:
            del self.sorted[bisect_left(self.sorted, old)]  #_ bisect_left(self.sorted, old)
        self.points[player] = (old or 0) + n
        insort(self.sorted, self.points[player])  #_ self.points[player]

    def rank(self, player):
        better = len(self.sorted) - bisect_right(self.sorted, self.points[player])  #_ bisect_right(self.sorted, self.points[player])
        return better + 1
# test: b = Leaderboard(); [b.add(p, n) for p, n in [("a", 10), ("b", 30), ("c", 20)]]; [b.rank(p) for p in "abc"] == [3, 1, 2]
# test: b = Leaderboard(); [b.add(p, n) for p, n in [("a", 10), ("b", 30), ("a", 25)]]; b.rank("a") == 1
# test: b = Leaderboard(); [b.add(p, n) for p, n in [("a", 5), ("b", 5), ("c", 1)]]; [b.rank(p) for p in "abc"] == [1, 1, 3]

"""
News Feed
level: medium
group: Social & messaging
tags: twitter, facebook, instagram, fan-out
lessons: system-design-news-feed, pubsub-pattern, redis-caching-patterns
related: live-comments, distributed-cache, leaderboard
task: Show each user the newest posts of the people they follow. Opening the app must be fast, even though some accounts have millions of followers.
idea: When someone posts, put the post into the ready-made feed of every follower. For stars with millions of followers that is too much work, so fetch their posts only when the feed is read.
eli5: The paper boy puts a paper in every letterbox, so yours is there when you wake up. Only the giant poster hangs in the square, and you look at it on your way.
time: Under 200 ms to open the feed
space: 2.4 TB for ready-made feeds
must: Write a post | See the newest posts of those you follow | Keep scrolling
should: The feed opens at once | New posts appear within seconds | Works for accounts with 100 M followers
math: Opening feeds | 300 M users × 10 a day ÷ 86,400 seconds | ≈ 35 k/s
math: New posts | 100 M a day ÷ 86,400 seconds | ≈ 1,200/s
math: Entries to write | 1,200/s × 200 followers | 240 k/s
math: Feeds in memory | 300 M users × 800 entries × 10 bytes | 2.4 TB
api: POST /posts { text, media } | Saves the post and returns immediately
api: GET /feed?before={post_id}&limit=20 | The next 20 posts, older than the last one seen
store: posts | id (key), author, text, media, created_at | One copy only. Feeds contain nothing but ids
store: follows | follower, followed | Indexed in both directions
store: feeds | user → newest 800 post ids | A list in Redis. It can be rebuilt at any time
deep: Push or pull | Push: write into all feeds when posting. Reading is simple, writing expensive. Pull: collect everything when reading. Writing is simple, reading slow. People read far more than they write, so push wins for most.
deep: The star problem | One post for 100 M followers would mean 100 M writes. Accounts above a limit are not pushed. Their few posts are fetched when someone reads and merged by time.
deep: Scrolling without gaps | Don't use page numbers: new posts would shift everything. Remember the last id and ask for older ones.
deep: Inactive users | Don't fill the feeds of people who haven't been here for a month. Build their feed when they come back.
choice: Distribution | Push, and pull for stars | Only one of the two | Fast for readers without a flood of writes
choice: In the feed | Post ids | Whole posts | Edits and deletions happen in one place only
choice: Scrolling | After the last id | Page numbers | No duplicates when new posts arrive
ask: How would you rank instead of sorting by time? | Take a few hundred candidates from the feed, score them with a model and return the best ones. Keep the order for a while, so scrolling stays stable.
ask: What happens when someone deletes a post? | Delete the post itself. Feeds still contain the id, but it is skipped when the posts are loaded.
ask: Someone follows a new account. | Mix in its latest posts the next time the feed is read. Nobody expects that in the same second.
spot: Few write, many read | One event must appear in many lists | A few accounts are a million times larger than the rest
trap: Pushing posts of stars to every follower | Copying the whole post into every feed | Page numbers in a list that changes
hint: Both lists are already sorted, newest first. You need the newest ones out of both. | heapq.merge joins sorted lists. What has to be reversed, and how many do you take?
prompt: Merge the ready-made feed with the posts of stars. Fill in the blanks so every test passes.
node: user:Writer@0,0
node: star:Star@0,2
node: server:Post service@1.2,1
node: database:Posts@1.2,2.4
node: cpu:Fan-out@2.4,0
node: zap:Feeds@3.5,0.5
node: server:Feed service@2.4,2
node: smartphone:Reader@3.5,2
step: 0>2=new_post 2>3=save +3 2~0=done :: Someone with 200 followers writes a post. It is saved once.
step: 2>4 4>5=200_feeds *5 :: In the background, its id is added to the ready-made feed of each follower.
step: 7>6=open_feed 6>5 5~6=ids 6>3 3~6=posts 6~7 +7 :: Opening the app means reading one list and loading the posts in it. That is fast.
step: 1>2=new_post 2>3=save 4=100_M_feeds? -4 :: A star posts. Writing into 100 million feeds would take far too long.
step: 2=star:_don't_push #4 +3 :: So the post is only saved, and nothing is pushed.
step: 7>6=open_feed 6>5 6>3=stars? 6~7=merged +7 :: When someone reads, the posts of the few stars they follow are merged in by time.
"""
from heapq import merge
from itertools import islice

def read_feed(ready, stars, limit):
    """Each list holds (time, post), newest first. Returns the newest posts of all of them."""
    lists = [ready, *stars]  #_ ready, *stars
    newest = merge(*lists, reverse=True)  #_ reverse=True
    return [post for time, post in islice(newest, limit)]  #_ limit
# test: read_feed([(9, "a"), (4, "b")], [[(7, "star")]], 3) == ["a", "star", "b"]
# test: read_feed([(9, "a"), (4, "b")], [], 1) == ["a"]
# test: read_feed([], [[(5, "x")], [(6, "y"), (1, "z")]], 10) == ["y", "x", "z"]

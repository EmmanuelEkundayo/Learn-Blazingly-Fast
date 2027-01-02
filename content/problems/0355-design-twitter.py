"""
355. Design Twitter
level: medium
pattern: Heaps
slug: design-twitter
tags: heap, design, hash-table
lessons: system-design-news-feed, k-way-merge, priority-queue
name: Merge the newest posts
task: Build a tiny social network: users can post, follow and unfollow. The feed of a user shows the ten newest posts by that user and everybody they follow.
idea: Every user's posts are already sorted by time. So a feed is a merge of several sorted lists, and a heap with the newest post of each person gives them in order.
eli5: Several friends each hold a pile of letters, newest on top. Look only at the top letters, take the newest one, and let that friend show the next.
time: O(f + 10 log f) for a feed with f followed people
space: O(posts + follows)
brute: Collect all posts of all followed people and sort them. | O(p log p) | O(p)
spot: The newest few of many sorted lists | Writing must be cheap and reading may do some work
trap: Users see their own posts too | Unfollowing somebody who was never followed must not crash
hint: In which order are the posts of a single user stored? | How many candidates are there for the newest post of the whole feed?
"""
from heapq import heapify, heappush, heappop

class Twitter:
    def __init__(self):
        self.clock, self.posts, self.follows = 0, {}, {}

    def post_tweet(self, user, tweet):
        self.clock += 1
        self.posts.setdefault(user, []).append((self.clock, tweet))  #: {user} posts "{tweet}" at time {self.clock}. It lands at the end of that user's own list.

    def get_news_feed(self, user):
        people = self.follows.get(user, set()) | {user}  #_ {user}
        fronts = [(-self.posts[p][-1][0], p, len(self.posts[p]) - 1) for p in people if self.posts.get(p)]
        heapify(fronts)  #: The feed of {user} needs posts by {" and ".join(sorted(people))}. Start with the newest post of each.
        feed = []
        while fronts and len(feed) < 10:  #_ len(feed) < 10
            _, p, i = heappop(fronts)
            feed.append(self.posts[p][i][1])  #: The newest candidate is by {p}: "{feed[-1]}".
            if i:
                heappush(fronts, (-self.posts[p][i - 1][0], p, i - 1))  #_ i - 1
        return feed

    def follow(self, user, other):
        self.follows.setdefault(user, set()).add(other)  #: {user} now follows {other}.

    def unfollow(self, user, other):
        self.follows.get(user, set()).discard(other)  #_ discard(other)

# view: bag({u: [t for _, t in l] for u, l in self.posts.items()}, label='posts', hot=p), bag(self.follows, label='follows'), row(feed)
# demo: t = Twitter()
# demo: t.post_tweet("ada", "hi"); t.post_tweet("bob", "sun"); t.post_tweet("ada", "code"); t.post_tweet("eve", "psst")
# demo: t.follow("ada", "bob")
# demo: t.get_news_feed("ada")
# test: t = Twitter(); t.post_tweet(1, 5); t.get_news_feed(1) == [5]
# test: t = Twitter(); t.post_tweet(1, 5); t.follow(1, 2); t.post_tweet(2, 6); t.get_news_feed(1) == [6, 5]
# test: t = Twitter(); t.post_tweet(1, 5); t.follow(1, 2); t.post_tweet(2, 6); t.unfollow(1, 2); t.get_news_feed(1) == [5]
# test: t = Twitter(); [t.post_tweet(1, i) for i in range(12)]; t.get_news_feed(1) == list(range(11, 1, -1))

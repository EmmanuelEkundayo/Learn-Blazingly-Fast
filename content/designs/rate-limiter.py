"""
Rate Limiter
level: easy
group: Building blocks
tags: token-bucket, redis, api-gateway, throttling
lessons: system-design-rate-limiter, rate-limiting, system-design-api-gateway
related: distributed-cache, key-value-store, notification-system
task: Stop any single user from sending too many requests, across all your servers, without slowing down everybody else.
idea: Give each user a bucket of tokens that refills at a steady pace. Every request takes one token, and an empty bucket means "too many requests". Keep the buckets in one fast place that all servers share.
eli5: You get one cookie every hour, and your jar holds five. You can eat five at once after a long wait, but then you must wait for the next one.
time: About 1 ms extra per request
space: 1 GB for 10 M users
must: Allow a set number of requests per user and time | Answer with 429 and say when to try again | Different limits for different routes and plans
should: Almost no extra delay | Correct across many servers | If the limiter breaks, the service goes on
math: Memory | 10 M users × 100 bytes | 1 GB
math: Keeping every timestamp instead | 10 M users × 100 requests × 8 bytes | 8 GB
math: Redis nodes | 1 M checks/s ÷ 100 k checks/s per node | 10
api: allow(user, route) → { ok, left, retry_after } | Called by the gateway before every request
api: 429 Too Many Requests, Retry-After: 12 | What a client sees when its bucket is empty
store: bucket | user + route (key), tokens, last_refill | Two numbers per user, deleted by itself once the bucket would be full
store: rules | route, plan, size, refill rate | Kept in the memory of every gateway and reloaded from time to time
deep: Why a token bucket | It allows short bursts but caps the average, and needs only two numbers. A plain counter per minute lets twice the limit through around the full minute.
deep: Two servers at once | Both read "1 token left" and both say yes. The check and the update must be one step, for example a small Lua script that Redis runs without interruption.
deep: No refill job needed | Don't add tokens every second for millions of users. Store the time of the last request and work out the refill when the next one comes.
deep: When Redis is down | Let requests through (fail open) and fall back to a rough limit in each server. Blocking all users because of the limiter would be worse. For logins, choose the opposite.
choice: Method | Token bucket | Counter per minute | Smooth at the edges of a minute and allows small bursts
choice: Where | At the gateway | In every service | One place to check, and blocked requests cost nothing further in
choice: If it fails | Let requests pass | Block everything | The limiter protects the service and must not bring it down
ask: How do you limit people without an account? | By IP address, with a higher limit, since a whole school can share one address. Combine it with an API key or a device id if you have one.
ask: How can the check be even faster? | Let every server take 10 tokens at a time and spend them locally. You lose a little accuracy and save most of the trips to Redis.
ask: How should clients react to a 429? | Wait for Retry-After, then try again with growing and slightly random pauses, so they don't all come back at the same moment.
spot: One user can use up what everyone shares | Protection against password guessing and scraping | Plans with different quotas
trap: Reading and writing the counter in two steps | One limit per server: ten servers allow ten times as much | Blocking everybody when Redis is down
hint: How many tokens came in since the last request? Multiply the time that has passed by the rate. | The bucket can't hold more than its size, so take the smaller of the two.
prompt: Write the token bucket. Fill in the blanks so every test passes.
node: user:Calm user@0,0
node: bot:Busy bot@0,2
node: shield:Gateway@1.3,1
node: zap:Buckets@1.3,2.5
node: server:API@2.6,1
step: 0>2=request 2>3=take_a_token 3~2=4_left :: Before anything else, the gateway takes a token from this user's bucket.
step: 2>4 4~2 2~0=200_OK +0 :: There was one, so the request goes on to the API.
step: 1>2=5_requests_at_once 2>3=take_5 3=bot:_0_left :: A bot sends five requests in one go. That is allowed: its bucket was full.
step: 1>2=one_more 2>3=take_1 3!2=empty :: The sixth finds an empty bucket.
step: 2!1=429,_wait_12_s -1 #4 :: The gateway refuses it right away. The API never notices.
step: 3=+1_every_12_s *3 0>2 2>4 +0 :: The bucket fills up again at a steady pace, and other users were never affected.
"""
class TokenBucket:
    def __init__(self, size, per_second):
        self.size, self.rate = size, per_second
        self.tokens, self.last = size, 0

    def allow(self, now):
        refill = (now - self.last) * self.rate  #_ (now - self.last) * self.rate
        self.tokens = min(self.size, self.tokens + refill)  #_ min(self.size, self.tokens + refill)
        self.last = now
        if self.tokens < 1:
            return False
        self.tokens -= 1  #_ self.tokens -= 1
        return True
# test: b = TokenBucket(2, 1); [b.allow(0), b.allow(0), b.allow(0)] == [True, True, False]
# test: b = TokenBucket(1, 0.5); [b.allow(0), b.allow(1), b.allow(2)] == [True, False, True]
# test: b = TokenBucket(3, 1); [b.allow(100) for _ in range(4)] == [True, True, True, False]

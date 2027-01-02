"""
Distributed Cache
level: medium
group: Building blocks
tags: redis, memcached, lru, cache-aside
lessons: system-design-distributed-cache, redis-caching-patterns, lru-cache, consistent-hashing-system
related: key-value-store, url-shortener, news-feed
task: Keep the answers to frequent questions in the memory of several machines, so that the database is asked as rarely as possible.
idea: Look in the cache first and ask the database only on a miss, then keep the answer for a while. Spread the keys over machines, and throw out what has not been used for longest.
eli5: Keep the books you need most on your desk. Only walk to the library when a book isn't there, and put back the one you haven't touched for weeks.
time: Under 1 ms on a hit
space: 100 GB in memory
must: get, set with an expiry time, delete | Make room when memory is full | Grow beyond one machine
should: Answers within a millisecond | At least 95 % hits | One lost machine must not bring down the database
math: What is worth keeping | 500 GB of data × 20 % | 100 GB
math: Machines | 100 GB ÷ 25 GB each | 4
math: What reaches the database | 100 k reads/s × 5 % misses | 5,000 reads/s
api: get(key) → value or nothing | Answered from memory
api: set(key, value, ttl) | Keeps the value for ttl seconds at most
api: delete(key) | Called after the database has changed
store: entry | key, value, expires_at | In a hash table, for lookups in one step
store: order of use | A doubly linked list, newest first | The last one goes when memory is full
deep: Reading and writing | Read: cache, on a miss the database, then fill the cache. Write: first the database, then delete the key. Deleting is safer than updating, because two writers can't leave an old value behind.
deep: Everybody misses at once | A popular entry expires and a thousand requests hit the database. Let only the first one fetch it while the others wait, and add some randomness to expiry times.
deep: Questions without an answer | If somebody keeps asking for ids that don't exist, every request goes to the database. Store "does not exist" for a short time as well.
deep: A machine dies | With consistent hashing, only its keys are spread over the others. Copies of each part avoid the sudden load on the database.
choice: Pattern | Cache aside | Write through | Only what is really read takes up memory
choice: When data changes | Delete the key | Write the new value | Two writers at the same time can't leave a wrong value
choice: Make room | Remove the least recently used | Remove the oldest | Old but popular entries stay
ask: How fresh is the data? | At worst as old as its expiry time. Prices or stock should be read from the database at the moment of buying.
ask: One key gets 100,000 requests a second. What now? | Keep it in the memory of every app server for a second or two, or store copies under several names.
ask: When is a cache the wrong tool? | If data is rarely read twice, changes all the time or must never be old. Look at the database indexes first.
spot: The same questions again and again | The database is the slowest part | Slightly old answers are fine
trap: No expiry time, so mistakes stay forever | All entries expiring in the same second | Treating the cache as the only copy of the data
hint: When is an entry still good? Compare its expiry time with now. | After a miss, load the value and store it with the time at which it expires.
prompt: Write the read path. Fill in the blanks so every test passes.
node: users:Users@0,1
node: server:App@1.2,1
node: zap:Cache 1|a–m@2.4,0
node: zap:Cache 2|n–z@3,1
node: database:Database@2.4,2
step: 0>1=product_7 1>3=product_7? 3!1=miss :: The hash of the key says: cache machine 2. It doesn't know product 7 yet.
step: 1>4 4~1=row 1>3=keep_60_s +3 :: The database answers. A copy goes into the cache, for 60 seconds.
step: 0>1 1>3 3~1=hit 1~0=1_ms +0 #4 :: The next thousand visitors get it from memory. The database has a rest.
step: 0>1=new_price 1>4=save 1>3=delete *4 :: The price changes: save it in the database, then delete the old copy.
step: -3 1!3 1>4=more_work ?4 :: Cache machine 2 fails. Its keys are misses for a while, and the database has more to do.
step: 1>2=product_7 2~1=hit +2 :: The ring gives those keys to the other machine, which fills up again quickly.
"""
class Cache:
    def __init__(self, load, ttl):
        self.load, self.ttl = load, ttl
        self.entries = {}

    def get(self, key, now):
        if key in self.entries:
            value, expires = self.entries[key]
            if now < expires:  #_ now < expires
                return value
        value = self.load(key)  #_ self.load(key)
        self.entries[key] = (value, now + self.ttl)  #_ now + self.ttl
        return value

    def changed(self, key):
        self.entries.pop(key, None)
# setup: calls = []
# setup: def load(key):
# setup:     calls.append(key)
# setup:     return key.upper()
# test: calls.clear(); c = Cache(load, 60); [c.get("a", 0), c.get("a", 59), len(calls)] == ["A", "A", 1]
# test: calls.clear(); c = Cache(load, 60); c.get("a", 0); c.get("a", 60); len(calls) == 2
# test: calls.clear(); c = Cache(load, 60); c.get("a", 0); c.changed("a"); c.get("a", 1); len(calls) == 2

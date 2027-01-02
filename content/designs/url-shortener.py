"""
URL Shortener
level: easy
group: Building blocks
tags: tinyurl, bitly, caching, id-generation
lessons: system-design-url-shortener, redis-caching-patterns, database-indexing
related: pastebin, unique-id-generator, distributed-cache
task: Turn long links into short ones, and send everyone who opens a short link to the right place, quickly and for years.
idea: Give every link a number that is never used twice, and write that number with 62 characters instead of 10 digits. Reading is a single lookup, so keep popular links in a cache.
eli5: A cloakroom: you hand in a big coat and get a small ticket with a number. Later the ticket is all you need to get the coat back.
time: Under 50 ms per redirect
space: 6 TB after 10 years
must: Create a short link for a long one | Redirect anyone who opens the short link | Let links expire and count clicks
should: Redirects that hardly ever fail | Codes that are short and never clash | 100 times more reading than writing
math: New links | 100 M links a month ÷ 2.6 M seconds | ≈ 40 writes/s
math: Redirects | 40 writes/s × 100 reads per link | ≈ 4,000 reads/s
math: Storage | 100 M links × 12 months × 10 years × 500 bytes | 6 TB
math: Codes with 7 characters | 62 ^ 7 | 3.5 T, enough for centuries
api: POST /links { url, expires_at? } | Stores the link and returns its short code
api: GET /{code} | Answers 302 with the long link in the Location header
store: links | code (key), url, owner, expires_at, created_at | Always read by its code, so a key-value store or an indexed table fits
store: clicks | code, day, count | Filled later from a queue, so counting never slows a redirect down
deep: Where codes come from | A shared counter hands out ranges of 1,000 numbers to each server. A server then creates codes on its own and asks for a new range when it runs out. Base 62 makes them short.
deep: Codes nobody can guess | Counting up means people can try the next code. If that matters, mix up the number with a secret before encoding it, or draw 7 random characters and try again on a clash.
deep: Keeping redirects fast | Few links get most of the clicks. A cache in front of the database answers more than 90 % of requests, and links never change, so the cache is hardly ever wrong.
deep: 301 or 302 | Browsers remember a 301 for good and never ask again: fast, but you lose the click counts and can't change the target. 302 brings every visitor back to you.
choice: Codes | A counter in base 62 | A hash of the link | Hashes clash once shortened, a counter never does
choice: Redirect | 302, not stored | 301, stored by browsers | Clicks can be counted and links can be switched off
choice: Counting clicks | A queue, in batches | An update for each click | One popular link would block its own row
ask: What if two people shorten the same link? | Give them two codes. They may have different owners, expiry dates and statistics, and checking for duplicates costs an index on long texts.
ask: How do you remove expired links? | Check the date when the link is read, and let a slow job delete old rows at night.
ask: What if the counter service fails? | Servers still have numbers left from their range. Run several counters with separate ranges, for example odd and even.
spot: Short names for long things: links, invitations, files | Far more reading than writing | An id must be short enough to type
trap: Shortening a hash and hoping it never clashes | Counting clicks in the same step as the redirect | Shortening your own short links in a circle
hint: How do you write a number in base 10? Take the remainder by 10 and divide by 10, until nothing is left. | Base 62 works the same way with 62 instead of 10. Each remainder picks a character from ALPHABET.
prompt: Write the heart of it: turn a number into a short code. Fill in the blanks so every test passes.
node: user:Visitor@0,1
node: server:App server@1.3,1
node: hash:Counter@1.3,0
node: zap:Cache@2.6,0.3
node: database:Links@2.6,1.8
node: inbox:Clicks@1.3,2.3
step: 0>1=long_link 1>2=next? 2~1=125 :: Someone hands in a long link. The server asks for the next free number and gets 125.
step: 1=125_→_"21" 1>4=21_→_link 1~0=lbf.tech/21 +4 :: 125 in base 62 is "21". The pair is stored and the short link goes back.
step: 0>1=GET_/21 1>3=21? 3!1=miss :: The first visitor opens it. The cache has never heard of "21".
step: 1>4=21? 4~1=long_link 1>3=keep_it +3 :: So the database answers, and the cache keeps a copy for the next visitors.
step: 0>1=GET_/21 1>3=21? 3~1=long_link 1~0=302 +0 :: From now on the cache answers alone. The browser is sent to the long link.
step: 1>5=one_click *5 1~0 :: The click goes into a queue and is counted later. The visitor does not wait for it.
"""
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode(number):
    code = ""
    while number > 0:
        number, rest = divmod(number, 62)  #_ 62
        code = ALPHABET[rest] + code  #_ ALPHABET[rest] + code
    return code or "0"

def decode(code):
    number = 0
    for ch in code:
        number = number * 62 + ALPHABET.index(ch)  #_ number * 62
    return number
# test: encode(125) == "21"
# test: encode(0) == "0"
# test: encode(61) == "Z"
# test: decode("21") == 125
# test: all(decode(encode(n)) == n for n in (1, 62, 3843, 10 ** 12))

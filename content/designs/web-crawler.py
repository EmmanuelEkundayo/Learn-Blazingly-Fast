"""
Web Crawler
level: medium
group: Search & location
tags: googlebot, search-engine, queue, politeness
lessons: system-design-web-crawler, bloom-filter, breadth-first-search, job-queues
related: autocomplete, job-scheduler, key-value-store
task: Visit a billion web pages a month by following links, save them, and don't bother any website with too many requests.
idea: It is a breadth-first search across the web. The hard part is the queue: one line per website with a pause between visits, and a memory of which addresses are already known.
eli5: You explore a town by asking at every house for more addresses. You keep a list of houses you have visited, and you never ring the same bell twice in a minute.
time: 400 pages per second
space: 100 TB a month
must: Follow links from a set of start pages | Save the content | Respect robots.txt and pauses
should: Grow by adding machines | Not get trapped in endless pages | Visit important pages more often
math: Speed | 1 B pages a month ÷ 2.6 M seconds | ≈ 400 pages/s
math: Storage | 1 B pages × 100 KB | 100 TB a month
math: Connections open at once | 400 pages/s × 2 seconds each | 800
math: Memory for known addresses | 10 B addresses × 10 bits ÷ 8 | 12.5 GB with a Bloom filter
api: next() → url | A worker asks for an address that may be visited now
api: done(url, content, links) | Saves the page and adds the new links
store: queue | One line per website, next allowed time | On disk, with the front part in memory
store: pages | url, hash of the content, time, file | The content goes into object storage
store: known | Bloom filter of all addresses | Says "certainly new" or "probably known"
deep: Being polite | If 400 workers took links from one queue, they might all hit the same site. So each website has its own line, belongs to one worker, and has a time before which it may not be visited again.
deep: Seen before? | The same page has many addresses. Clean them first: lower case, no part after #, sorted parameters. Then ask the Bloom filter, which needs 10 bits per address.
deep: Equal pages | Many sites copy each other. A hash of the text finds exact copies; a similarity hash finds pages that differ only in details.
deep: Traps | A calendar with a "next month" link never ends. Limit the depth and the number of pages per site, and the length of an address.
choice: Order | Breadth first, with priorities | Depth first | Good pages are usually few links away, and no site swallows the crawler
choice: Known addresses | Bloom filter | A table of all addresses | Fits into memory; a few pages missed by mistake don't matter
choice: Division | By website | By address | Pauses can be kept without asking other machines
ask: How often do you visit a page again? | Learn from the past: if it changed on the last three visits, come sooner, otherwise later.
ask: What about pages that are built with JavaScript? | They need a real browser, which is a hundred times more expensive. Use it only when the plain page is almost empty.
ask: A worker crashes. What happens to its sites? | It only borrowed them. When the loan runs out, another worker takes over the lines.
spot: Exploring something whose size is unknown | Other people's servers set the pace | The same item is found over and over again
trap: Forgetting DNS: a lookup for every page is slow, so cache it | Marking an address as known only after the visit | Ignoring robots.txt
hint: Which site may be visited next? The one with the earliest allowed time. | After a visit, the site goes back with a new time: now plus the pause.
prompt: Plan the visits so that no site is disturbed. Fill in the blanks so every test passes.
node: list-checks:Queue|one line per site@0,1
node: cpu:Worker@1.4,1
node: globe:Websites@2.8,0
node: archive:Pages@2.8,2
node: funnel:Known?@1.4,2.4
step: 0>1=a.com/home 1>2=GET 2~1=page :: A worker takes an address whose website may be visited now, and loads the page.
step: 1>3=save +3 1=found_3_links :: The page is saved. It contains three links.
step: 1>4=known? 4~1=two_are_new *4 :: The links are cleaned up and checked. One has been seen before.
step: 1>0=two_new_ones +0 :: The new ones go into the lines of their websites.
step: 0=a.com:_wait_1_s ?0 0>1=b.org/ 1>2 2~1 :: a.com gets a break. Meanwhile the worker visits another site.
step: 1=next_month?_page_501 -1 :: A calendar that never ends! The limit per website stops the trap.
"""
from heapq import heapify, heappop, heappush

def plan(sites, pause, count):
    """sites: {name: [pages]}. Returns (time, page), one visit at a time, each takes 1 second."""
    ready = [(0, name) for name in sites]
    heapify(ready)
    now, visits = 0, []
    while ready and len(visits) < count:
        allowed, name = heappop(ready)  #_ heappop(ready)
        now = max(now, allowed)  #_ max(now, allowed)
        visits.append((now, sites[name].pop(0)))
        if sites[name]:
            heappush(ready, (now + pause, name))  #_ now + pause
        now += 1
    return visits
# test: plan({"a": ["a1", "a2"], "b": ["b1"]}, 5, 9) == [(0, "a1"), (1, "b1"), (5, "a2")]
# test: plan({"a": ["a1", "a2", "a3"]}, 2, 9) == [(0, "a1"), (2, "a2"), (4, "a3")]
# test: plan({"a": ["a1"], "b": ["b1"]}, 5, 1) == [(0, "a1")]

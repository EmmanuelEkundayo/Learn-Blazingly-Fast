"""
Ad Click Counter
level: hard
group: Data & compute
tags: stream-processing, kafka, flink, aggregation
lessons: event-driven-architecture, message-queue-concepts, idempotency
related: metrics-monitoring, leaderboard, url-shortener
task: Count clicks on ads, per ad and minute. Advertisers pay by these numbers, so they must be right, even when events arrive late or twice.
idea: Write every click to a durable log first. A stream job sorts the clicks into windows of one minute by the time of the click, ignores repeated ids, and waits a little for latecomers.
eli5: You sort letters into boxes by the date on the stamp, not by the day they arrive. You leave a box open a bit longer, because some letters are slow.
time: Numbers ready in under 5 min
space: 100 GB of raw clicks a day
must: Clicks per ad and minute | The most clicked ads | Filters by country and device
should: Exact enough to send a bill | No click lost in a crash | Handles ten times the usual load
math: Clicks | 1 B a day ÷ 86,400 seconds | ≈ 12 k/s
math: Peak | 12 k/s × 5 | 60 k/s
math: Raw data | 1 B × 100 bytes | 100 GB a day
math: Rows per minute | 2 M ads × 1,440 minutes × 1 % | ≈ 29 M a day with a click
api: POST /clicks { id, ad, time, country } | Answers as soon as the click is in the log
api: GET /ads/{id}/clicks?from&to | Ready-made counts, no adding up of raw data
store: raw clicks | id, ad, time, country, device | In a log for a week, then in cheap storage for recounting
store: counts | ad, minute, country → number | In a column store, for quick sums over time
deep: Time of the click, not of arrival | A phone in a tunnel reports its click ten minutes later. It still belongs to the minute in which it happened.
deep: When is a window finished? | The job assumes that after, say, two minutes hardly anything arrives any more. Then it writes the count. Even later clicks lead to a correction.
deep: Counting twice | After a crash the job reads a part of the log again. So it saves its counts and its position in the log together. In addition, each click has an id that counts only once per window.
deep: An ad that everyone clicks | All its clicks go to one machine. Add a random number from 0 to 9 to the key, count in ten places, and add up the ten results.
choice: Processing | A stream | A nightly job | Advertisers want to react the same day. A nightly recount finds mistakes
choice: Storage | Counts and raw clicks | Only counts | After a programming error you can count again
choice: Latecomers | Wait two minutes, then correct | Wait for everybody | The numbers would never be ready
ask: How do you check that the numbers are right? | Every night, count the raw clicks again in a completely different way and compare.
ask: How do you recognise fraud? | Mark suspicious clicks, for example a hundred a minute from one address, and count them separately. Don't delete anything.
ask: Advertisers want totals for a month. | Make hourly sums from the minutes, and daily sums from the hours. A month is then only 30 rows.
spot: Count a stream of events | Some events are late or repeated | The numbers are worth money
trap: Using the time of arrival | Adding to a database row for each click | Throwing the raw data away
hint: Which minute does second 125 belong to? Divide by 60 and round down. | A window is finished when the latest time seen is more than the allowed delay after its end.
prompt: Count clicks per minute. Fill in the blanks so every test passes.
node: smartphone:Phones@0,1
node: server:Collector@1.2,1
node: scroll-text:Log@2.4,1
node: cpu:Stream job@3.6,1
node: database:Counts@4.8,1
node: archive:Raw clicks@2.4,2.5
step: 0>1=12:00:58 1>2=append 1~0=ok +2 :: A click is written to the log at once. From now on it can't get lost.
step: 2>3 3=12:00_→_1 :: The stream job puts it into the window of its minute, here 12:00.
step: 0>1=again 1>2 2>3 3=known_id:_still_1 ?3 :: The phone was not sure and sent it twice. The id is known, so it does not count again.
step: 0>1=12:00:59 1>2 2>3 3=12:00_→_2 :: At 12:02 another click from 12:00 arrives. The window is still open.
step: 3=12:00_is_finished 3>4=12:00:_2 +4 :: After two minutes of patience the window closes, and the count is written.
step: 2>5=keep_everything +5 5>4=nightly_recount :: The raw clicks are kept. At night they are counted again to check the result.
"""
class ClickCounter:
    def __init__(self, patience=120):
        self.patience, self.latest = patience, 0
        self.open, self.done = {}, {}

    def click(self, id, ad, time):
        minute = time // 60  #_ time // 60
        if minute not in self.done:
            self.open.setdefault(minute, {}).setdefault(ad, set()).add(id)  #_ add(id)
        self.latest = max(self.latest, time)
        for m in sorted(self.open):
            if (m + 1) * 60 + self.patience <= self.latest:  #_ (m + 1) * 60 + self.patience
                self.done[m] = {ad: len(ids) for ad, ids in self.open.pop(m).items()}
# test: c = ClickCounter(); [c.click(*x) for x in [("a", 7, 58), ("a", 7, 58), ("b", 7, 59), ("c", 7, 180)]]; c.done == {0: {7: 2}}
# test: c = ClickCounter(); [c.click(*x) for x in [("a", 7, 58), ("c", 7, 179)]]; c.done == {}
# test: c = ClickCounter(0); [c.click(*x) for x in [("a", 7, 0), ("b", 8, 61), ("late", 7, 30)]]; c.done == {0: {7: 1}}

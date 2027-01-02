"""
Online Auction
level: medium
group: Money & bookings
tags: ebay, bidding, concurrency, realtime
lessons: server-sent-events, event-sourcing, idempotency
related: ticket-booking, live-comments, payment-system
task: People bid on an item until the time runs out. The highest bid wins, everybody sees the current price at once, and most bids arrive in the last seconds.
idea: All bids for one item must be decided one after the other. So each item has a queue and a single place where "is this higher?" is answered. Different items never have to wait for each other.
eli5: In the hall there is one auctioneer per painting. Everybody may shout at the same time, but the auctioneer listens to one after the other.
time: Price visible in under 1 s
space: 50 GB of bids a day
must: Start an auction | Place a bid | See the current price | Announce the winner
should: No valid bid is lost | The price never goes down | Works during the rush at the end
math: Bids | 100 M a day ÷ 86,400 seconds | ≈ 1,200/s
math: Storage | 100 M × 500 bytes | 50 GB a day
math: Price updates | 10 bids/s × 20,000 watching | 200 k/s for one popular item
api: POST /auctions/{id}/bids { amount } | Accepted, or refused with the current price
api: GET /auctions/{id}/stream | Server-sent events with the new price
store: bids | auction, number, user, amount, time, accepted? | Nothing is changed or deleted: the proof in case of a dispute
store: auctions | id, seller, ends_at, highest bid, status | The highest bid as a quick summary
deep: Two bids at the same moment | The price is 100. Ana bids 120, Ben 110. If both read 100, Ben could overwrite Ana. An update with the condition "only if my bid is higher" lets just one through.
deep: Store first, decide later | A bid goes into a durable queue, divided by auction. Even if the bidding service fails, no bid is lost, and the order is clear.
deep: The end | The server's clock decides, not the browser's. Many auctions are extended if a bid arrives in the last minute, which takes the sense out of bidding at the last second.
deep: Showing the price to everyone | Each connection server subscribes to the auctions its users are watching and passes on the price. For very popular items a few updates per second are enough.
choice: Order | One queue per auction | A database lock | Fast even when a hundred people bid on the same item
choice: Updates | Server-sent events | Asking every few seconds | The price is right when it counts
choice: Bids | Keep all | Only the highest | Disputes, fraud checks and a second place in case the winner doesn't pay
ask: How do automatic bids up to a maximum work? | Store the maximum secretly. When a new bid arrives, work out the next step in the same place that decides about bids.
ask: The service that ends auctions was down for five minutes. | The end time is in the database. Bids after it are refused even if nobody has closed the auction yet.
ask: Is the amount a bidder sees always up to date? | It can be a second old. That is why a bid can be refused, and the answer contains the real price.
spot: Many people change the same value | The order decides who wins | A rush at a known time
trap: Reading the price and writing the bid in two steps | Trusting the time in the browser | One lock for all auctions
hint: Which two conditions must a bid meet? It must be in time, and it must be higher. | A bid in the last minute moves the end: to one minute after this bid.
prompt: Decide about bids. Fill in the blanks so every test passes.
node: user:Ana@0,0
node: user:Ben@0,2.5
node: inbox:Queue|one per item@1.3,1
node: gavel:Auctioneer@2.6,1
node: database:Bids@2.6,2.5
node: radio:Watchers@3.9,1
step: 0>2=120_€ 1>2=110_€ :: Ana and Ben bid at almost the same moment. Both bids go into the queue of this item.
step: 2>3 3=100_→_120 3>4=save +3 :: One after the other! Ana's 120 is higher than the 100 so far.
step: 3>5=now_120_€ 3~0 0=you_lead +0 :: Everybody who is watching sees the new price.
step: 2>3=110_€ 3!1 1=too_low -1 :: Ben's 110 is now too low. He hears the real price and can bid again.
step: 1>2=130_€ 2>3 3=10_s_left:_+1_min *3 :: Ten seconds before the end he bids 130. So the auction goes on for another minute.
step: 3>5=sold_for_130_€ 3~1 1=you_won +1 :: The time is over. The server's clock decides, and the highest bid wins.
"""
class Auction:
    def __init__(self, start, ends_at, extend=60):
        self.price, self.winner = start, None
        self.ends_at, self.extend = ends_at, extend
        self.history = []

    def bid(self, user, amount, now):
        ok = now < self.ends_at and amount > self.price  #_ amount > self.price
        self.history.append((user, amount, ok))
        if ok:
            self.price, self.winner = amount, user  #_ amount, user
            self.ends_at = max(self.ends_at, now + self.extend)  #_ now + self.extend
        return ok
# test: a = Auction(100, 1000); [a.bid("ana", 120, 1), a.bid("ben", 110, 1), a.winner] == [True, False, "ana"]
# test: a = Auction(100, 1000); a.bid("ana", 120, 990); a.ends_at == 1050
# test: a = Auction(100, 1000); [a.bid("ana", 120, 1000), a.winner, len(a.history)] == [False, None, 1]
# test: a = Auction(100, 1000); a.bid("ana", 120, 5); a.ends_at == 1000

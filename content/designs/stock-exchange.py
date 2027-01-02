"""
Stock Exchange
level: hard
group: Money & bookings
tags: order-book, matching-engine, low-latency, robinhood
lessons: heap-operations, event-sourcing, priority-queue
related: online-auction, payment-system, leaderboard
task: People place orders to buy and sell shares. Whenever a buyer is willing to pay what a seller asks, they trade, in microseconds and in a strictly fair order.
idea: Each share has an order book with the best buyer and the best seller on top. One single thread works through the orders one by one, entirely in memory. A log of all orders makes that safe.
eli5: Two queues face each other: buyers with the highest offer in front, sellers with the lowest price in front. As long as the two in front agree, they shake hands.
time: Under 100 µs per order
space: 100 GB of orders a day
must: Orders with a price limit | Cancel orders | Best price first, then the earlier one
should: The same result every time | Microseconds, not milliseconds | Nothing lost in a crash
math: Orders | 1 B a day ÷ 23,400 trading seconds | ≈ 43 k/s
math: Time for one order | 1 ÷ 430 k at the peak × 1,000,000 | ≈ 2.3 µs on one thread
math: Log | 1 B × 100 bytes | 100 GB a day
api: order { id, share, buy or sell, price, quantity } | Confirmed once it is in the log
api: cancel { id } | Takes what is left out of the book
api: feed: trades and best prices | For everybody at the same time
store: log | number, order, time | Every order, in order, before it is processed
store: order book | price → orders waiting, by age | In memory only. Can be rebuilt from the log
deep: Why a single thread? | Orders for the same share depend on each other. Locks between threads would take longer than the work itself. One thread does millions of steps a second, and each share can have its own.
deep: The log is the truth | An order is first written to the log and copied to a second machine. The program is strictly predictable: the same log always gives the same book. So the spare machine takes over at once.
deep: The order book | Buyers sorted by price from high to low, sellers from low to high, and by time at the same price. The best ones must be at hand at once; cancelling must be quick too.
deep: Partial trades | If someone buys 100 and the best seller has just 60, they trade 60. The remaining 40 go on to the next seller or wait in the book.
choice: Processing | One thread per share | Many threads with locks | Faster, and the order is never in doubt
choice: Safety | Log and second machine | A database for each order | Writing to the end of a log takes microseconds
choice: Price of a trade | The one of the order that waited | The middle | Simple and known in advance
ask: How do you check whether the buyer has enough money? | Before the order reaches the book. The amount is blocked and released after the trade or when it is cancelled.
ask: How do you treat everybody fairly? | One entrance gives each order a number. From then on only this number counts. Some exchanges even use cables of equal length.
ask: What about the app for private investors? | It doesn't need microseconds. Ordinary web services with queues accept orders and pass them on to the exchange.
spot: Two sides sorted by price | The order of events decides about money | Everything must be repeatable
trap: Floating-point numbers for prices | Forgetting that the earlier order comes first at equal prices | A database call in the middle of matching
hint: Python's heap has the smallest value on top. How do you get the highest buying price there? | They trade as long as the buyer's price is at least the seller's.
prompt: Match buyers and sellers. Fill in the blanks so every test passes.
node: user:Buyer@0,0
node: user:Seller@0,2
node: scroll-text:Log|1, 2, 3 …@1.3,1
node: cpu:Matching|one thread@2.6,1
node: server:Spare@2.6,2.5
node: megaphone:Market feed@3.9,1
step: 1>2=sell_60_at_10.00 2>3 3=sells:_60_@_10.00 :: Someone offers 60 shares for 10.00. The order gets a number and waits in the book.
step: 2>4=same_log +4 :: The spare machine reads the same log and has the same book at any time.
step: 0>2=buy_100_up_to_10.05 2>3 *3 :: A buyer wants 100 and would pay up to 10.05. That is more than the seller asks.
step: 3=60_traded_at_10.00 3~0 3~1 0=bought_60 1=sold_60 +0 +1 :: They trade 60 shares at the price of the order that was there first.
step: 3>5=60_@_10.00 3=buys:_40_@_10.05 :: Everybody sees the trade. The other 40 wait in the book.
step: -3 4=takes_over +4 4>5 :: The machine breaks down. The spare one has the same book and carries on.
"""
from heapq import heappop, heappush

def match(orders):
    """orders: (side, price in cents, quantity), in order of arrival. Returns trades (price, quantity)."""
    buys, sells, trades = [], [], []
    for number, (side, price, quantity) in enumerate(orders):
        if side == "buy":
            heappush(buys, [-price, number, quantity])  #_ -price
        else:
            heappush(sells, [price, number, quantity])
        while buys and sells and -buys[0][0] >= sells[0][0]:  #_ -buys[0][0] >= sells[0][0]
            buy, sell = buys[0], sells[0]
            n = min(buy[2], sell[2])  #_ min(buy[2], sell[2])
            trades.append((-buy[0] if buy[1] < sell[1] else sell[0], n))
            buy[2] -= n
            sell[2] -= n
            if not buy[2]:
                heappop(buys)
            if not sell[2]:
                heappop(sells)
    return trades
# test: match([("sell", 1000, 60), ("buy", 1005, 100)]) == [(1000, 60)]
# test: match([("sell", 1000, 60), ("buy", 999, 100)]) == []
# test: match([("sell", 1002, 50), ("sell", 1001, 50), ("buy", 1005, 80)]) == [(1001, 50), (1002, 30)]
# test: match([("buy", 1005, 10), ("sell", 1000, 10)]) == [(1005, 10)]

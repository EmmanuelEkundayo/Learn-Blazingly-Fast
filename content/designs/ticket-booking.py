"""
Ticket Booking
level: medium
group: Money & bookings
tags: ticketmaster, airbnb, reservations, locking
lessons: system-design-booking, database-transactions, idempotency, saga-pattern
related: payment-system, online-auction, ride-hailing
task: Sell 50,000 seats while a million people press "buy" at the same moment. No seat may be sold twice.
idea: Reserve first, pay later. Choosing a seat holds it for a few minutes, and only the database decides who was first. Before that, a waiting room lets in only as many people as the system can handle.
eli5: You put a towel on a chair at the pool, but it counts for ten minutes only. If you don't come back, someone else may have the chair.
time: Seat held in under 1 s
space: 25 MB of seats per event
must: See free seats | Hold a seat while paying | Never sell a seat twice
should: Survives the rush at the start | Fair order | Holds end by themselves
math: The rush | 1 M people ÷ 60 seconds | ≈ 17 k/s
math: Seats | 50,000 × 500 bytes | 25 MB per event
math: Longest wait | 1 M people ÷ 5,000 let in per minute | 200 minutes, but sold out long before
api: GET /events/{id}/seats | The seat map. May be a few seconds old
api: POST /holds { event, seats } → hold, until | Succeeds only if all of the seats are free
api: POST /holds/{id}/pay | Turns the hold into a sale
store: seats | event, seat, status, held_by, held_until | One row per seat. Here it is decided who was first
store: orders | id, user, seats, amount, payment | Written together with the sale, in one transaction
deep: Who was first? | One update with a condition: "set to held where the seat is free or its hold has run out". The database carries out one after another. If no row was changed, somebody else was faster.
deep: Holds that end | The time is stored in the row. A hold that has run out simply counts as free, so no clean-up job has to be on time.
deep: The waiting room | The page for everyone is static and comes from a CDN. Each visitor gets a number. A small service lets in a few thousand per minute, and only they reach the booking system.
deep: Payment arrives too late | If the hold ends while the bank is still working, extend it once before paying. If the seat is gone anyway, pay the money back automatically.
choice: Locking | A hold with a time limit | A database lock while paying | Database locks can't stay open for ten minutes
choice: Seat map | A few seconds old | Always exact | A million people look at it; the truth is checked when booking
choice: Rush | Waiting room | More servers | The seats are the limit, not the computers
ask: What changes for tickets without seat numbers? | Count down instead of picking a row. To avoid everybody waiting for a single counter, divide it into several parts.
ask: How do you stop bots? | Limits per account and card, tickets with names, a check at the entrance of the waiting room.
ask: How do you book several seats together? | In one transaction, always in the same order of seat numbers, so that two buyers can't block each other. All or nothing.
spot: Few things, many buyers | Time passes between choosing and paying | Selling twice is worse than being slow
trap: First checking whether the seat is free and then writing | Holds without an end | Trusting the seat map in the browser
hint: A seat can be taken when it has no hold, or when the hold has run out. | For several seats: check them all first, and only then change something.
prompt: Hold and sell seats. Fill in the blanks so every test passes.
node: users:1 M fans@0,1
node: hourglass:Waiting room@1.2,1
node: server:Booking@2.4,1
node: database:Seats@3.7,0
node: credit-card:Payment@3.7,2
step: 0>1=go! 1=5,000_per_minute :: Everybody comes at once. The waiting room gives out numbers and lets in a few at a time.
step: 1>2=Ana:_seat_A1 2>3=hold_A1_if_free 3~2=yes +3 :: Ana picks a seat. The database marks it as held for ten minutes.
step: 1>2=Ben:_seat_A1 2>3=hold_A1_if_free 3!2=taken -3 :: A moment later Ben wants the same one. The condition fails, and nothing is changed.
step: 2>4=Ana_pays 4~2=ok 2>3=A1_sold +3 :: Ana pays. Seat and order are saved together, in one transaction.
step: 3=B7:_held_until_20:10 ?3 2>4=…no_payment :: Someone else holds B7 but never pays.
step: 3=20:10:_free_again 1>2=Ben:_seat_B7 2>3=hold_B7_if_free 3~2 +3 :: After ten minutes the hold counts for nothing. Ben gets the seat.
"""
class Seats:
    def __init__(self, names):
        self.seats = {s: ("free", None, 0) for s in names}

    def available(self, seat, now):
        status, _, until = self.seats[seat]
        return status == "free" or (status == "held" and now >= until)  #_ now >= until

    def hold(self, wanted, user, now, minutes=10):
        if not all(self.available(s, now) for s in wanted):  #_ all(self.available(s, now) for s in wanted)
            return False
        for s in wanted:
            self.seats[s] = ("held", user, now + minutes)
        return True

    def sell(self, seat, user, now):
        status, holder, until = self.seats[seat]
        if status != "held" or holder != user or now >= until:  #_ holder != user
            return False
        self.seats[seat] = ("sold", user, 0)
        return True
# test: s = Seats(["A1"]); [s.hold(["A1"], "ana", 0), s.hold(["A1"], "ben", 1)] == [True, False]
# test: s = Seats(["A1"]); s.hold(["A1"], "ana", 0); s.hold(["A1"], "ben", 10) is True
# test: s = Seats(["A1", "A2"]); s.hold(["A2"], "ana", 0); s.hold(["A1", "A2"], "ben", 1); s.available("A1", 1) is True
# test: s = Seats(["A1"]); s.hold(["A1"], "ana", 0); [s.sell("A1", "ben", 1), s.sell("A1", "ana", 1), s.hold(["A1"], "ben", 99)] == [False, True, False]

"""
Ride Hailing
level: hard
group: Search & location
tags: uber, lyft, geospatial, matching
lessons: system-design-ride-sharing, websockets, event-driven-architecture, saga-pattern
related: nearby-places, ticket-booking, payment-system
task: A person asks for a ride, the closest free driver gets the request, and both see each other move on the map.
idea: Two jobs with opposite needs. Positions change all the time and may be lost, so they live in memory only. Matching a driver must happen exactly once, so it needs a lock.
eli5: Taxis shout where they are every few seconds, and nobody writes it down. But when you get into one, it is written in the book, and nobody else can take it.
time: Driver found in under 1 min
space: 100 MB of live positions
must: Ask for a ride and see the price | Find a driver nearby | Follow the car on the map
should: No driver gets two rides at once | Matching within a minute | Works per city if another city fails
math: Positions | 1 M drivers ÷ 4 seconds | 250 k updates/s
math: In memory | 1 M drivers × 100 bytes | 100 MB
math: Rides | 10 M a day ÷ 86,400 seconds | ≈ 120/s
api: POST /rides { from, to } → ride, price | Starts the search for a driver
api: WebSocket (driver): position, every 4 s | Also used to send offers to the driver
api: POST /rides/{id}/accept | Only the driver who holds the offer may accept
store: positions | square → drivers, in memory | With an expiry time: silent drivers disappear by themselves
store: rides | id, rider, driver, status, price | In SQL. The status only moves forward
store: offer | driver → ride, for 10 seconds | A lock with an expiry time in Redis
deep: 250,000 positions per second | No database needs to store them all. Redis keeps the latest one per driver in map squares. A sample goes into a stream for statistics and arrival times.
deep: One driver, one offer | Two searches may find the same driver. "Set if not present" lets only one of them win. If the driver doesn't answer within 10 seconds, the lock ends and the next one is asked.
deep: Closest by road | A driver across the river is near but far to drive. Take the 20 nearest and work out the real driving time for these only.
deep: The ride as a state machine | searching → offered → accepted → driving → paid. Each step is allowed only from the one before. Repeated or late messages then do no harm.
choice: Positions | Only in memory | Database | They are out of date after four seconds anyway
choice: Offers | One driver after the other | To all at once | No driver accepts in vain. Sending to several is faster when drivers are rare
choice: Division | By city | By user id | Riders and drivers of a ride are always in the same city
ask: How do you set higher prices when many people want a ride? | Count requests and free drivers for each square, every minute. The price at the time of the order is stored with the ride.
ask: The driver loses the connection during a ride. | The ride goes on. The app keeps the positions and sends them later; the price is worked out at the end.
ask: What if matching crashes in the middle? | The ride is still "searching" in the database. Another worker picks up rides that have been searching for too long.
spot: Two sides that have to find each other | Positions change every few seconds | One resource can be given away only once
trap: Saving every position in the main database | Checking and reserving a driver in two steps | Measuring distance as the crow flies
hint: Go through the drivers from near to far. Who can't get an offer now? | An offer that has run out no longer counts. Store until when the new one is valid.
prompt: Offer a ride to the nearest free driver. Fill in the blanks so every test passes.
node: user:Rider@0,1
node: server:Rides@1.3,1
node: database:Trips@1.3,2.5
node: map-pin:Positions|in memory@2.6,0
node: lock:Offers|10 s each@2.6,2
node: car:Driver A@4,0
node: car:Driver B@4,2
step: 5>3=I_am_here 6>3=I_am_here *3 :: Every four seconds each driver reports a position. Only the latest one is kept, in memory.
step: 0>1=to_airport 1>2=searching +2 :: A rider orders. The ride is saved with the status "searching".
step: 1>3=who_is_near? 3~1=A,_then_B :: The positions around the rider give a list of drivers, the nearest first.
step: 1>4=lock_A +4 1>5 5=10_s? ?5 :: Driver A is locked for ten seconds and gets the offer. Nobody else can ask A now.
step: 5!1 5=no_answer -5 1>4=lock_B 1>6=offer :: A does not answer. The lock ends, and B is next.
step: 6~1=accept 1>2=accepted +2 1~0=B_is_coming +6 :: B accepts. This is written to the database, and the rider sees the car on the map.
"""
class Dispatch:
    def __init__(self):
        self.offers = {}  # driver: (ride, valid until)
        self.busy = set()

    def offer(self, ride, drivers, now, seconds=10):
        """drivers: nearest first. Returns the driver who gets the offer."""
        for d in drivers:
            held = self.offers.get(d)
            if d in self.busy or (held and now < held[1]):  #_ now < held[1]
                continue
            self.offers[d] = (ride, now + seconds)  #_ now + seconds
            return d
        return None

    def accept(self, ride, driver, now):
        offered, until = self.offers.get(driver, (None, 0))
        if offered != ride or now >= until:  #_ offered != ride
            return False
        self.busy.add(driver)
        return True
# test: x = Dispatch(); [x.offer("r1", ["A", "B"], 0), x.offer("r2", ["A", "B"], 1)] == ["A", "B"]
# test: x = Dispatch(); x.offer("r1", ["A"], 0); [x.offer("r2", ["A"], 9), x.offer("r2", ["A"], 10)] == [None, "A"]
# test: x = Dispatch(); x.offer("r1", ["A"], 0); [x.accept("r2", "A", 1), x.accept("r1", "A", 1)] == [False, True]
# test: x = Dispatch(); x.offer("r1", ["A"], 0); x.accept("r1", "A", 11) is False

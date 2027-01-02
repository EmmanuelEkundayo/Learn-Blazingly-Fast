"""
Unique ID Generator
level: easy
group: Building blocks
tags: snowflake, distributed-systems, uuid
lessons: database-sharding, system-design-database-sharding
related: url-shortener, key-value-store, chat-app
task: Hand out ids on many machines at once. No two may ever be equal, they should fit into 64 bits, and newer ids should be larger.
idea: Build the id from three parts: the time, the number of the machine, and a counter. Machines never have to ask each other, because each one has its own number.
eli5: Every ticket machine in town prints the time, its own number and a running number. Two tickets can never be the same, and nobody has to call the other machines.
time: Less than 1 µs, no network
space: 8 bytes per id
must: Ids that are unique across all machines | 64-bit numbers | Roughly sorted by time
should: Thousands of ids per second and machine | No central service that can fail | Safe when clocks are adjusted
math: How long 41 bits of milliseconds last | 2 ^ 41 ÷ (1,000 × 86,400 × 365) | ≈ 69 years
math: Machines with 10 bits | 2 ^ 10 | 1,024
math: Ids per machine with 12 bits | 2 ^ 12 per ms × 1,000 ms | ≈ 4 M per second
api: next_id() → 64-bit number | A function inside each service, without a network call
store: machine number | 0 to 1,023, given out when a machine starts | The only thing the machines must agree on, for example through ZooKeeper or a database row
deep: Three parts in one number | The time goes into the highest bits, so sorting by id sorts by time. Then come 10 bits for the machine and 12 for the counter. Shifting and OR put them together.
deep: Many ids in the same millisecond | The counter goes up. After 4,096 ids it is full, and the machine waits for the next millisecond.
deep: The clock goes backwards | Time servers correct clocks. If the time is smaller than last time, wait until it has caught up, or stop and raise an alarm. Never just carry on, or ids repeat.
deep: Why not random ids | UUIDs of version 4 need no agreement at all, but have 128 bits and no order. New rows then land all over a database index and make inserts slow. Version 7 puts the time first.
choice: Method | Time + machine + counter | A counter in one database | No single point that fails or slows everyone down
choice: Size | 64 bits | 128-bit UUID | Half the space in every index and in every row that points to it
choice: Order | Roughly by time | Strictly one after another | A strict order would need one place that all machines ask
ask: Are ids from different machines exactly in order? | No, only as well as the clocks agree, usually within a few milliseconds. If you need an exact order, for example in a chat, count per conversation.
ask: How does a machine get its number? | It claims a free one when it starts and renews the claim. If the claim runs out, it must stop handing out ids.
ask: Do the ids give anything away? | Yes: when something was created, and roughly how many there are. Use random ids where that matters.
spot: Many machines create records at the same time | Sharded databases have no common counter | You want to sort by id
trap: Two machines with the same number | Ignoring a clock that jumps back | JavaScript can't hold 64-bit numbers exactly: send ids as text
hint: The lowest 12 bits belong to the counter, so how far must the machine number move to the left? | The time must make room for the machine (10 bits) and the counter (12 bits).
prompt: Put the three parts into one number. Fill in the blanks so every test passes.
node: server:Service A|machine 1@0,0
node: server:Service B|machine 2@0,2
node: cpu:Generator 1@1.3,0
node: cpu:Generator 2@1.3,2
node: clock:Clock@1.3,1
node: database:Orders@2.6,1
step: 0>2=id? 2>4=time? 4~2=ms_1000 :: Service A needs an id. Its own generator looks at the clock: no call to another machine.
step: 2=1000_|_1_|_0 2~0 0>5 +5 :: The id is time 1000, machine 1, counter 0. Done in less than a microsecond.
step: 0>2=id? 2=1000_|_1_|_1 2~0 :: Another id in the same millisecond: only the counter goes up.
step: 1>3=id? 3>4 4~3 3=1000_|_2_|_0 :: At the same moment machine 2 makes one as well. Its machine number keeps the ids apart.
step: 0>5 1>5 +5 :: The database gets ids from both, unique and sorted by time.
step: 4=back_to_ms_998! -4 ?2 :: The clock was corrected backwards. The generator waits until 1000 is over, because old ids would come again.
"""
def make_id(ms, machine, counter):
    return ms << 22 | machine << 12 | counter  #_ machine << 12

def parts(id):
    counter = id & 0xFFF
    machine = id >> 12 & 0x3FF  #_ 0x3FF
    return id >> 22, machine, counter  #_ id >> 22
# test: make_id(1, 1, 1) == 4198401
# test: parts(make_id(1000, 7, 42)) == (1000, 7, 42)
# test: make_id(1001, 0, 0) > make_id(1000, 1023, 4095)
# test: parts(make_id(2 ** 41 - 1, 1023, 4095)) == (2 ** 41 - 1, 1023, 4095)

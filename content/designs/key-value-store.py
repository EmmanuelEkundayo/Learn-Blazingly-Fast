"""
Key-Value Store
level: hard
group: Building blocks
tags: dynamo, cassandra, replication, quorum
lessons: system-design-key-value-store, consistent-hashing-system, cap-theorem, eventual-consistency
related: distributed-cache, unique-id-generator, metrics-monitoring
task: Build a database with just two operations, put and get, that holds more data than one machine can and keeps working when machines fail.
idea: Place machines and keys on a ring. A key belongs to the next machines clockwise, and a write counts once enough of them have confirmed it. Then no single machine matters.
eli5: Every note is copied to three friends. If you ask two of them, at least one has the newest note, even if the third is asleep.
time: A few ms per read or write
space: 30 TB with three copies
must: put(key, value) and get(key) | Add and remove machines while running | Survive the loss of a machine
should: Always writable | Grow by adding machines | Let users choose between fresh and fast
math: Data | 10 B keys × 1 KB | 10 TB
math: With copies | 10 TB × 3 | 30 TB
math: Machines | 30 TB ÷ 2 TB each | 15
math: Overlap of reads and writes | 2 written + 2 read - 3 copies | 1 machine has the newest value
api: put(key, value, version?) | Writes to N machines and returns once W of them have confirmed
api: get(key) → value, version | Asks the machines and returns once R have answered
store: value | key, value, version, timestamp | The version shows which of two copies is newer
store: log and sorted files | Append-only log, table in memory, sorted files on disk | Writing is only appending, which is fast. Files are merged later
deep: Who stores what? | Hash keys and machines onto the same ring. If a machine is added, only the keys between it and its neighbour move. Each machine gets many places on the ring, so the load is even.
deep: How many must agree? | With N = 3 copies, write to W = 2 and read from R = 2. Since W + R > N, every read meets at least one machine with the newest value.
deep: A machine is down | A neighbour keeps its writes with a note "belongs to C" and passes them on when C is back. Copies that drift apart are found by comparing hash trees.
deep: Two writes at the same time | Two people change the same key on different machines. The last timestamp wins, which is simple but loses one write. Version vectors notice the conflict and let the app decide.
choice: Distribution | Consistent hashing | hash(key) % machines | With %, nearly every key moves when one machine is added
choice: During a network split | Stay available | Refuse writes | A shopping cart should always work; a bank would choose the opposite
choice: On disk | Log and sorted files | A B-tree | Much faster writes, slightly slower reads
ask: How do you avoid searching every file for a missing key? | Each file has a Bloom filter that says "certainly not here" without touching the disk.
ask: What is a hot key, and what helps? | One key gets a large part of all requests. Put a cache in front of it, or split it into several keys and combine them when reading.
ask: How do you delete something? | Write a marker called a tombstone. If you simply removed the value, an old copy on another machine would bring it back.
spot: Simple access by key with huge amounts of data | Writes must always succeed | More data than fits on one machine
trap: Using the remainder by the number of machines | W + R ≤ N, and wondering about old values | All copies in the same data centre
hint: The ring is sorted. Which function finds the first position that is not smaller than the key's hash? | Behind the last machine the ring starts again from 0. Use the remainder by its length.
prompt: Find the machines that store a key. Fill in the blanks so every test passes.
node: user:Client@0,1
node: router:Coordinator@1.2,1
node: database:A@2.4,0
node: database:B@3,1
node: database:C@2.4,2
node: archive:D@1.2,2.4
step: 0>1 1=→_A,_B,_C :: A client wants to save its cart. The coordinator hashes the key. On the ring it belongs to A, B and C.
step: 1>2=v7 1>3=v7 1>4=v7 :: It sends the new value to all three copies at once.
step: 2~1=ok 3~1=ok 1~0=saved +2 +3 ?4 :: Two confirmations are enough (W = 2). The client does not wait for the slow third one.
step: -4 1!4 1>5=keep_for_C :: C is down. The next machine on the ring takes the write and notes that it belongs to C.
step: 0>1=get_cart 1>2 1>3 2~1=v7 3~1=v7 :: A read asks two machines (R = 2). At least one of them has the newest version.
step: 5>4=here_is_v7 +4 :: C is back and gets what it missed. All copies agree again.
"""
from bisect import bisect_left

def machines_for(key_hash, ring, copies):
    """ring: sorted list of (position, machine)"""
    positions = [p for p, _ in ring]
    i = bisect_left(positions, key_hash)  #_ bisect_left(positions, key_hash)
    found = []
    while len(found) < copies:
        machine = ring[i % len(ring)][1]  #_ i % len(ring)
        if machine not in found:  #_ machine not in found
            found.append(machine)
        i += 1
    return found
# setup: RING = [(10, "A"), (30, "B"), (50, "A"), (70, "C")]
# test: machines_for(20, RING, 2) == ["B", "A"]
# test: machines_for(75, RING, 1) == ["A"]
# test: machines_for(40, RING, 3) == ["A", "C", "B"]
# test: machines_for(70, RING, 2) == ["C", "A"]

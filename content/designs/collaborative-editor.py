"""
Collaborative Editor
level: hard
group: Social & messaging
tags: google-docs, operational-transformation, crdt, realtime
lessons: websockets, event-sourcing, eventual-consistency
related: chat-app, file-sync, live-comments
task: Several people write in the same document at the same time. Everybody sees the changes of the others at once, and in the end everybody has the same text.
idea: Don't send the text, send small changes such as "insert X at 5". One server puts the changes of a document in order, and adjusts positions if something else was inserted before them.
eli5: You want to put a sticker on page 5 of a shared album, but a friend has just glued in a page before it. So your page is now number 6, and the sticker goes there.
time: Own typing at once, others within 100 ms
space: 1.2 TB of changes a day
must: Several people write at the same time | See the cursors of the others | Older versions can be restored
should: Typing never waits for the network | Everybody ends up with the same text | Goes on after a lost connection
math: Changes | 10 M people × 300 changes a day ÷ 86,400 | ≈ 35 k/s
math: Storage for changes | 10 M × 300 × 400 bytes | 1.2 TB a day
math: People in one document | 100 people × 3 changes/s × 99 receivers | ≈ 30 k messages/s
api: WebSocket: change { doc, base_version, insert or delete, position } | Says which version the change was made on
api: WebSocket: applied { version, change, author } | The adjusted change, for everybody
api: GET /docs/{id} → snapshot, version | For opening a document
store: changes | doc, version (sorted), author, change | Nothing is ever overwritten. This is also the history
store: snapshots | doc, version, text | Every few hundred changes, so that opening doesn't replay them all
deep: Why positions go wrong | The text is "cat". Anna inserts "s" at 3, Ben inserts "the " at 0 at the same time. If Anna's change is applied as it is, the "s" lands in the middle. It has to move by 4.
deep: Operational transformation | The server knows the version a change was based on. It adjusts the change against everything that came in since, gives it the next version and sends it to all.
deep: The other way: CRDT | Every letter gets its own id and hangs behind another letter instead of at a position. Changes can then be applied in any order, even without a server, at the cost of more memory.
deep: One document, one server | All connections of a document end up on the same server, which makes the order simple. If it fails, another one loads the last snapshot and the changes after it.
choice: Merging | Transformation on one server | CRDT | Less data per letter, and there is a server anyway
choice: Sending | Small changes | The whole text | Two people can't overwrite each other
choice: Storage | Changes and snapshots | Only the latest text | History and undo come for free
ask: What happens without a connection? | The editor collects the changes. When it is back, it sends them with their base version, and the server adjusts them like any other late change.
ask: How do cursors work? | They are sent over the same connection but never stored. Their positions are adjusted by the same rule.
ask: How does undo work with several people? | It undoes your own last change by sending its opposite as a new change, adjusted to the current text.
spot: Several people change the same thing at once | Own changes must show immediately | Conflicts are normal, not an exception
trap: Locking the whole document | The last one to save wins | Two inserts at the same place without a fixed rule
hint: If something was inserted in front of your position, by how much does it shift? | By the length of the inserted text. What if both insert at exactly the same place? One fixed rule must decide, here the author's name.
prompt: Adjust an insertion to another one that came first. Fill in the blanks so every test passes.
node: laptop:Anna@0,0
node: laptop:Ben@0,2
node: server:Doc server|one per doc@1.5,1
node: list-checks:Changes@3,0.2
node: camera:Snapshots@3,1.8
step: 0=cat|s 1=the_|cat :: Both see "cat". Anna adds an "s" at the end, Ben writes "the " in front. Both see their own change at once.
step: 1>2=insert_"the_"_at_0 2>3=version_8 +3 :: Ben's change arrives first. It becomes version 8.
step: 0>2=insert_"s"_at_3 ?2 :: Anna's change says "at 3", but it was made on version 7, before Ben's.
step: 2=3_+_4_=_7 2>3=version_9 :: Ben inserted 4 letters in front of it, so her position moves from 3 to 7.
step: 2~0=the_at_0 2~1=s_at_7 :: Each gets the other's change, in a form that fits the text they see.
step: 0=the_cats 1=the_cats +0 +1 2>4=now_and_then :: Both read "the cats". From time to time the whole text is saved as a snapshot.
"""
def adjust(mine, other):
    """Each is (position, text, author). other was applied first: where does mine go now?"""
    position, text, author = mine
    at, inserted, who = other
    if at < position or (at == position and who < author):  #_ at < position
        position += len(inserted)  #_ len(inserted)
    return position, text, author

def insert(text, change):
    position, new, _ = change
    return text[:position] + new + text[position:]  #_ text[position:]
# setup: def both(text, a, b):
# setup:     return insert(insert(text, a), adjust(b, a)), insert(insert(text, b), adjust(a, b))
# test: both("cat", (3, "s", "anna"), (0, "the ", "ben")) == ("the cats", "the cats")
# test: both("ab", (1, "X", "anna"), (1, "Y", "ben")) == ("aXYb", "aXYb")
# test: adjust((2, "x", "a"), (5, "yy", "b")) == (2, "x", "a")

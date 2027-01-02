"""
File Sync
level: hard
group: Media & files
tags: dropbox, google-drive, deduplication, chunking
lessons: system-design-file-storage, idempotency, event-sourcing
related: pastebin, collaborative-editor, video-streaming
task: A folder that is the same on all your devices. Changes show up everywhere within seconds, and large files don't have to be sent completely each time.
idea: Cut files into blocks and name each block by its hash. Then only blocks the server doesn't know have to be uploaded, and a file is nothing but a list of hashes.
eli5: If you change one page of a book, you don't send the whole book again. You send the new page and a note about where it goes.
time: Changes visible in a few seconds
space: 1 EB before removing duplicates
must: Upload, download, delete | The same on all devices | Get older versions back
should: Use little bandwidth | Never lose a file | Work offline and catch up later
math: Files | 100 M users × 10 GB | 1 EB
math: Blocks in a 1 GB file | 1 GB ÷ 4 MB | 250
math: A small change | 1 block × 4 MB | 4 MB to send, not 1 GB
math: Changes | 100 M users × 2 a day ÷ 86,400 seconds | ≈ 2,300/s
api: POST /files/check { hashes } → missing | Which of these blocks do you not have yet?
api: PUT /blocks/{hash} | Uploads one block. Doing it twice changes nothing
api: POST /files/commit { path, hashes, base_version } | The file is now this list of blocks
api: GET /changes?after={cursor} | Waits until something changes, then returns it
store: blocks | hash → 4 MB of data | In object storage. The same content is stored once
store: versions | file, version, list of hashes, device, time | Old versions cost only what really changed
store: changes | user, number, file, version | Each device remembers how far it has read
deep: Blocks with hashes | SHA-256 of the content is the name. If anything changes, so does the name. Two equal blocks have the same name, so they are stored once, even across files.
deep: First blocks, then the list | Upload all missing blocks and only then commit the new list. If the connection breaks in between, the old version remains complete.
deep: Telling other devices | Every device keeps a request open that is answered as soon as something changes. It then asks for everything after its last number and loads the blocks it lacks.
deep: Two changes offline | Both devices changed the same file. The second commit has an old base version and is refused. Keep both: the second becomes "file (Ben's copy)".
choice: Unit | Blocks of 4 MB | Whole files | A small change stays a small upload
choice: Conflict | Keep both files | The last one wins | Nobody loses work without noticing
choice: Metadata | SQL with transactions | Key-value store | A commit must happen completely or not at all
ask: A byte is inserted at the start of a file. Don't all blocks shift? | With fixed sizes, yes. So cut where the content itself has a certain pattern (a rolling hash). Then only one block changes.
ask: When may a block be deleted? | When no version refers to it any more. Count the references, and wait a few days before you really delete.
ask: Is storing equal blocks only once a risk? | Across users, somebody could find out whether a certain file exists. Limit it to one account, or ask for proof that they own the content.
spot: Large files with small changes | Several devices that are sometimes offline | The same content many times
trap: Committing the list before all blocks are there | Deciding by the clock of a device | Silently overwriting a conflict
hint: Which hashes of the new file does the server not know? | The same block can appear twice in a file, but you only need to upload it once.
prompt: Find out which blocks to upload. Fill in the blanks so every test passes.
node: laptop:Laptop@0,1.3
node: server:Sync server@1.5,1.3
node: boxes:Blocks@1.5,2.7
node: list:Versions@1.5,0
node: smartphone:Phone@3,1.3
step: 0=A_B_C_→_A_X_C *0 :: You change the middle of a file. On the laptop, block B becomes block X.
step: 0>1=A,_X,_C? 1>2=known? 2~1=A,_C 1~0=only_X_is_missing :: The laptop sends just the hashes. The server already has two of the three blocks.
step: 0>2=block_X +2 :: Only the new block travels: 4 MB instead of the whole file.
step: 0>1=commit_A_X_C 1>3=version_2 +3 :: Now the file is saved as a new list. Version 1 still exists and costs next to nothing.
step: 1>4=news! 4~1=after_no._17? :: The phone was waiting for news and asks what has happened since number 17.
step: 1>4=A_X_C 4>2=block_X 2~4 +4 :: It gets the new list and fetches the one block it lacks. Both devices have the same file.
"""
from hashlib import sha256

def split(data, size):
    return [data[i:i + size] for i in range(0, len(data), size)]  #_ i + size

def missing(data, known, size=4):
    """The blocks that must be uploaded, each once."""
    need = {}
    for block in split(data, size):
        name = sha256(block.encode()).hexdigest()  #_ block.encode()
        if name not in known:  #_ name not in known
            need[name] = block
    return list(need.values())
# setup: def names(data, size=4):
# setup:     return {sha256(b.encode()).hexdigest() for b in split(data, size)}
# test: missing("aaaabbbbcccc", names("aaaabbbbcccc")) == []
# test: missing("aaaaXXXXcccc", names("aaaabbbbcccc")) == ["XXXX"]
# test: missing("aaaaaaaabb", set()) == ["aaaa", "bb"]

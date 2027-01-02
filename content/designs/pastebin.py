"""
Pastebin
level: easy
group: Media & files
tags: gist, object-storage, expiry
lessons: system-design-file-storage, cdn-basics, redis-caching-patterns
related: url-shortener, file-sync, unique-id-generator
task: People paste a text, get a link and share it. The text can be large, can expire, and is read more often than it is written.
idea: Separate the large from the small. The text goes into cheap object storage, and a small row in the database knows where it is, who owns it and when it expires.
eli5: The library card is small and quick to find. It tells you on which shelf the heavy book stands.
time: Under 100 ms to open
space: 3.7 TB a year
must: Store a text and get a link | Read it through the link | Let it expire or delete it
should: Links that can't be guessed | Nothing disappears before its time | Cheap for large texts
math: New texts | 1 M a day ÷ 86,400 seconds | ≈ 12 writes/s
math: Reading | 12 writes/s × 10 | 120 reads/s
math: Storage | 1 M a day × 365 × 10 KB | ≈ 3.7 TB a year
math: Rows in the database | 1 M × 365 × 200 bytes | 73 GB a year
api: POST /pastes { text, expires_in?, private? } → link | Accepts up to 10 MB
api: GET /{code} | The text, or 404 if it has expired
api: DELETE /{code} | With the secret key from creation
store: pastes | code (key), object_key, size, expires_at, owner | Small rows that fit into memory
store: text | object_key → content | In object storage, compressed
deep: Why not all in the database? | Large texts make tables slow to back up and push useful rows out of memory. Object storage costs a fraction and grows without any work.
deep: Codes | Private links must not be guessable, so draw 8 random characters instead of counting up. With 62 characters there are 218 trillion codes, so clashes are rare. The database's unique key catches them.
deep: Expiry | Check the date when reading, so nothing expired is ever shown. Cleaning up is a separate matter: a job deletes old rows, and the storage has its own rule for old files.
deep: Order of writing | First the file, then the row. If something goes wrong in between, a file without a row remains, which the clean-up finds. The other way round, a link would lead to nothing.
choice: Large texts | Object storage | A database column | Cheaper, and the database stays small
choice: Codes | Random | Counting up | Nobody can walk through other people's texts
choice: Expiry | On reading, plus a job | Only a job | Never shows something that has expired
ask: A text is opened by millions. | Put a CDN in front. A paste never changes, so it can be kept until it expires.
ask: How do you prevent abuse? | Limits per address, a maximum size, a check for malware and stolen data, and a way to report a text.
ask: "Delete after reading" – how? | Reading and deleting must be one step in the database, otherwise two readers at the same moment both see it.
spot: Large content with little data about it | Things that expire | Written once, read many times, never changed
trap: Putting megabytes into database rows | Relying on the clean-up job for expiry | Codes in ascending order for private texts
hint: When has a text expired? Compare its date with now. Some never expire. | If a code is taken, draw another one.
prompt: Create and read a paste. Fill in the blanks so every test passes.
node: user:Author@0,0
node: user:Reader@0,2
node: server:API@1.3,1
node: archive:Object storage@2.6,0
node: database:Rows@2.6,2
step: 0>2=10_KB_of_text 2=code_x7Kq :: Someone pastes a text. The server draws a random code.
step: 2>3=text +3 :: The large part goes into object storage first.
step: 2>4=x7Kq_→_file,_1_day +4 2~0=link :: Then a small row: where the file is and when it expires. The author gets the link.
step: 1>2=GET_/x7Kq 2>4 4~2=still_valid 2>3 3~2 2~1=text +1 :: A reader opens the link. The row says it is still valid, and the file is delivered.
step: 1>2=GET_/x7Kq 2>4 4~2=expired 2!1=404 -1 :: The next day it has expired. The date is checked on every read, so the file is not shown.
step: 2=at_night 2>4=delete_old 2>3=delete_old #3 :: Later a job removes the row and the file to free the space.
"""
class Pastes:
    def __init__(self, draw):
        self.draw, self.rows = draw, {}

    def create(self, text, now, ttl=None):
        code = self.draw()
        while code in self.rows:  #_ code in self.rows
            code = self.draw()
        self.rows[code] = (text, now + ttl if ttl else None)  #_ now + ttl
        return code

    def read(self, code, now):
        text, expires = self.rows.get(code, (None, None))
        if expires is not None and now >= expires:  #_ now >= expires
            return None
        return text
# test: p = Pastes(iter(["a"]).__next__); p.create("hi", 0, 10); [p.read("a", 9), p.read("a", 10)] == ["hi", None]
# test: p = Pastes(iter(["a", "a", "b"]).__next__); [p.create("x", 0), p.create("y", 0)] == ["a", "b"]
# test: p = Pastes(iter(["a"]).__next__); p.create("hi", 0); p.read("a", 10 ** 9) == "hi"
# test: Pastes(None).read("nope", 0) is None

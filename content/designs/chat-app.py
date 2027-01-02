"""
Chat App
level: medium
group: Social & messaging
tags: whatsapp, messenger, websockets, realtime
lessons: system-design-chat, websockets, redis-pubsub, message-queue-concepts
related: live-comments, notification-system, collaborative-editor
task: People write to each other, alone or in groups. Messages arrive at once, stay in order, and wait for those who are offline.
idea: Every phone keeps one connection open. First store the message with a number for its conversation, then deliver it. Whoever was offline asks for everything after the last number they have.
eli5: Each conversation is a notebook with numbered lines. When you come back from holiday, you say "I have read up to line 41" and get the rest.
time: Under 200 ms between two phones
space: 200 GB of messages a day
must: Messages between two people and in groups | Sent, delivered, read | Catch up after being offline
should: Fast delivery | Never lose or reorder messages | The same history on all devices
math: Messages | 50 M users × 40 a day | 2 B a day
math: Per second | 2 B ÷ 86,400 seconds | ≈ 23 k/s
math: Open connections | 50 M users × 20 % online | 10 M
math: Connection servers | 10 M ÷ 100 k each | 100
math: Storage | 2 B × 100 bytes | 200 GB a day
api: WebSocket: send { conversation, client_id, text } | The client id makes sending the same message twice harmless
api: WebSocket: message { conversation, seq, from, text } | Pushed to every device in the conversation
api: GET /conversations/{id}/messages?after=41 | Everything that was missed
store: messages | conversation (partition), seq (sorted), sender, text, time | One conversation lies together on disk, so reading the latest 50 is one step
store: read marks | conversation, user, last_seq | One number per person instead of one per message
store: sessions | user → connection server | In Redis, removed when the connection drops
deep: Finding the right server | Anna is connected to server 1, Ben to server 2. A table in Redis knows who is where. Server 1 sends the message on through a channel that server 2 listens to.
deep: The order | Clocks of phones are wrong. So the server gives each message the next number in its conversation. Everybody sorts by that number.
deep: Offline | The message is stored before it is delivered. If nobody is connected, a push notification wakes the phone, which then asks for everything after its last number.
deep: Large groups | Deliver to 200 members one by one. For 100,000 members, only tell the connected devices that there is something new, and let them fetch it.
choice: Connection | WebSocket | Asking every few seconds | Messages arrive at once, without millions of empty questions
choice: Order | A number per conversation | Timestamps | Clocks differ; numbers leave no doubt and show gaps
choice: Database | Partitioned by conversation | One large table by time | Reading a chat touches one partition only
ask: What happens when a connection server crashes? | Its phones connect to another one and ask for messages after their last number. Nothing is lost, since everything was stored first.
ask: How does end-to-end encryption change the design? | The server stores and forwards what it can't read. Search and previews have to happen on the phone, and each device needs its own key.
ask: How do you show "online"? | Each connection sends a sign of life every 30 seconds. After two missed ones the user counts as offline. Only tell people who have the chat open.
spot: Both sides send at any time | Order matters inside a small group | People lose their connection all the time
trap: Delivering first and storing later | Sorting by the phone's clock | Showing a message twice after a retry
hint: The next number is one more than the last. How many messages are there already? | A message that the client sends again has an id you already know. Return the same number as before.
prompt: Number the messages and let people catch up. Fill in the blanks so every test passes.
node: smartphone:Anna@0,0
node: server:Server 1@1.2,0
node: database:Messages@1.2,1.2
node: users:Who is where@2.4,1.2
node: server:Server 2@2.4,0
node: smartphone:Ben@3.6,0
node: bell:Push@3.6,1.2
step: 0>1=Hi_Ben! 1>2=no._42 +2 :: Anna's message reaches her server. First it is stored and gets number 42 in this chat.
step: 1~0=✓_sent 1>3=Ben? 3~1=server_2 :: Anna sees one tick. Now the server asks where Ben is connected.
step: 1>4=no._42 4>5=Hi_Ben! +5 :: Server 2 holds Ben's connection and hands him the message.
step: 5~4=got_42 4~1 1~0=✓✓ +0 :: Ben's phone confirms. Anna sees two ticks.
step: -5 0>1=Lunch? 1>2=no._43 1>6=wake_him :: Ben is in a tunnel. Number 43 is stored, and a push notification waits for his phone.
step: 5>4=after_42? 4>2 2~4=43 4~5=Lunch? +5 :: He is back and asks for everything after 42. Nothing is missing, nothing comes twice.
"""
class Conversation:
    def __init__(self):
        self.messages, self.numbers = [], {}

    def send(self, client_id, text):
        if client_id in self.numbers:  #_ client_id in self.numbers
            return self.numbers[client_id]
        seq = len(self.messages) + 1  #_ len(self.messages) + 1
        self.messages.append((seq, text))
        self.numbers[client_id] = seq
        return seq

    def after(self, last_seen):
        return [text for seq, text in self.messages if seq > last_seen]  #_ seq > last_seen
# test: c = Conversation(); [c.send("a1", "Hi"), c.send("b1", "Hello")] == [1, 2]
# test: c = Conversation(); c.send("a1", "Hi"); c.send("a1", "Hi"); len(c.messages) == 1
# test: c = Conversation(); [c.send(str(i), f"m{i}") for i in range(5)]; c.after(3) == ["m3", "m4"]
# test: c = Conversation(); c.after(0) == []

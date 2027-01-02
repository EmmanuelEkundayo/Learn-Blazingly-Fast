"""
Live Comments
level: medium
group: Social & messaging
tags: facebook-live, twitch, pubsub, realtime
lessons: redis-pubsub, server-sent-events, pubsub-pattern, websockets
related: chat-app, news-feed, video-streaming
task: While a live video is running, everyone who watches sees new comments within a second. Some videos have a million viewers.
idea: A comment does not go to people but to servers. Every server says which videos its viewers are watching, gets each comment once, and passes it on to all of its viewers.
eli5: The announcer doesn't call every fan. He speaks into one microphone, each stand has a loudspeaker, and everybody near it hears him.
time: Under 1 s from sender to viewers
space: 200 GB of comments a day
must: Write a comment | See new comments without reloading | See the latest ones when joining late
should: Delay below a second | A million viewers per video | It may drop a few comments when there are too many
math: Deliveries | 1 M viewers × 10 comments/s | 10 M/s
math: Connection servers | 1 M viewers ÷ 50 k each | 20
math: Messages between servers | 10 comments/s × 20 servers | 200/s instead of 10 million
math: Storage | 1 B comments a day × 200 bytes | 200 GB a day
api: POST /videos/{id}/comments { text } | Saves and publishes the comment
api: GET /videos/{id}/stream | Server-sent events: new comments, as long as the connection is open
api: GET /videos/{id}/comments?before={id} | Older ones, for scrolling up
store: comments | video (partition), id (sorted by time), user, text | The latest 50 of a video are one read
store: subscriptions | video → connection servers | In memory. Changes with every viewer who comes or goes
deep: Servers as multipliers | With a million viewers, a comment makes 20 messages between servers. Each server then writes to 50,000 open connections, which are in its own memory.
deep: One direction is enough | Viewers receive a lot and rarely write. Server-sent events use plain HTTP, and browsers reconnect on their own. Comments are sent as a normal request.
deep: Too fast to read | Nobody can read 500 comments a second. Collect for half a second and send them together, and show only a part when there are too many. Your own comment is always shown.
deep: Not missing anything | A viewer who reconnects sends the id of the last comment. The server sends what came after it and then goes on live.
choice: Transport | Server-sent events | WebSocket | One direction is enough, and it is simpler to run
choice: Distribution | By server | By viewer | 20 messages instead of a million
choice: Overload | Leave some out | Deliver all with a delay | A live comment that comes a minute late is worthless
ask: One server has viewers of thousands of small videos. Is that a problem? | It would subscribe to very many channels. Send viewers of the same video to the same servers where possible.
ask: How do you keep out insults? | A quick check before publishing. A slower model looks at the comments afterwards and sends a "remove" event to the viewers.
ask: The video has viewers all over the world. | Connect people to the nearest region. Each comment travels once to each region and is multiplied there.
spot: One message, a huge audience | Most people only read | A small loss is fine, a delay is not
trap: A database query per viewer and second | One message per viewer between servers | Updating the page for every single comment
hint: A server should get a comment once, no matter how many of its viewers watch the video. Which data structure has no duplicates? | Look up the servers of the video. What do you return if nobody is watching?
prompt: Find the servers that need a comment. Fill in the blanks so every test passes.
node: user:Commenter@0,1
node: server:Comment API@1,1
node: database:Comments@1,2.3
node: radio:Channel|video 7@2,1
node: server:Server A@3,0
node: server:Server B@3,2
node: users:50,000 viewers@4,0
node: users:50,000 viewers@4,2
step: 6>4 7>5 4>3=video_7 5>3=video_7 :: Viewers keep a connection open. Each server subscribes to the videos its viewers watch.
step: 0>1=Goal! 1>2=save +2 :: Someone writes a comment. First it is saved.
step: 1>3=Goal! 3>4 3>5 :: It is published once. Every subscribed server gets one copy.
step: 4>6=×_50,000 5>7=×_50,000 +6 +7 :: Each server passes it on to its own viewers. Two messages became 100,000.
step: 1>3=500/s ?3 4=collect_½_s 5=collect_½_s :: Too many comments to read? The servers collect for half a second and leave some out.
step: 7>5=had_81 5>2=after_81 2~5 5~7=82_83 +7 :: After a lost connection, a viewer gets what was missed and is live again.
"""
class Channels:
    def __init__(self):
        self.servers = {}

    def watch(self, video, server):
        self.servers.setdefault(video, {})  #_ {}
        self.servers[video][server] = self.servers[video].get(server, 0) + 1  #_ + 1

    def leave(self, video, server):
        self.servers[video][server] -= 1
        if self.servers[video][server] == 0:  #_ == 0
            del self.servers[video][server]

    def targets(self, video):
        return sorted(self.servers.get(video, {}))
# test: c = Channels(); [c.watch(7, "A") for _ in range(1000)]; c.watch(7, "B"); c.targets(7) == ["A", "B"]
# test: c = Channels(); c.watch(7, "A"); c.watch(7, "A"); c.leave(7, "A"); c.targets(7) == ["A"]
# test: c = Channels(); c.watch(7, "A"); c.leave(7, "A"); c.targets(7) == []
# test: Channels().targets(1) == []

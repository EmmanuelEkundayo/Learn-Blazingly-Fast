"""
Video Streaming
level: hard
group: Media & files
tags: youtube, netflix, cdn, transcoding, hls
lessons: system-design-video-streaming, cdn-basics, system-design-cdn, job-queues
related: live-comments, file-sync, job-scheduler
task: People upload videos and others watch them all over the world, on any device and any connection, without waiting.
idea: Cut each video into pieces of a few seconds and prepare every piece in several qualities. The player picks a quality piece by piece, and the pieces come from a server nearby.
eli5: A film is cut into many tiny clips, each in a small and a large version. On a bad connection your player takes small clips, so the film never stops.
time: Starts in under 2 s
space: 1 PB of new video a day
must: Upload large files | Watch on any device | Jump to any place in the video
should: No pauses on a bad connection | Starts quickly everywhere | No video is ever lost
math: New material | 500 hours a minute × 60 × 24 | 720 k hours a day
math: Storage | 720 k hours × 1.5 GB for all qualities | ≈ 1 PB a day
math: Traffic | 10 M viewers × 5 M bits/s | 50 T bits/s
math: From the origin | 50 T bits/s × 5 % not in the CDN | 2.5 T bits/s
api: POST /videos → upload link for parts | The browser uploads straight to the file storage
api: GET /videos/{id}/master.m3u8 | The list of qualities and pieces
api: GET /videos/{id}/720p/00042.ts | One piece. Never changes, so caches can keep it forever
store: videos | id, owner, title, status, duration | In a database, small
store: pieces | video / quality / number | In object storage such as S3, distributed by the CDN
deep: Uploading | Large files arrive in parts, straight into the storage. If the connection breaks, only the missing part is sent again. Your own servers never touch the data.
deep: Preparing | A queue hands pieces to hundreds of workers. Since the pieces are independent, an hour of video is ready in minutes. The lowest quality comes first, so it can be watched early.
deep: Adapting to the connection | The player measures how long each piece took. If it has little in reserve, it takes a lower quality for the next piece, otherwise a higher one.
deep: The CDN | Popular videos are on servers close to the viewers. Rare ones come from the central storage and need the most thought about cost.
choice: Format | Pieces over HTTP (HLS, DASH) | One large file | Quality can change, and ordinary caches work
choice: Qualities | Prepared in advance | Produced while watching | Watched often, produced once
choice: Old, rare videos | Few qualities, cheap storage | Everything everywhere | Most of the videos are hardly ever watched
ask: A video goes viral within minutes. | Its pieces are soon in every CDN location. If many miss at once, the CDN sends only one request to the origin and serves everybody from it.
ask: How do you count views? | The player sends events to a queue. They are added up in batches, and suspicious ones are removed before they count.
ask: What is different for live video? | The pieces are only a second or two long and have to be prepared while it is running. The delay is about three pieces.
spot: Large files for many people | The same content for everyone | Connections differ a lot
trap: Sending videos through your app servers | Just one quality for all | Preparing a video during the upload request
hint: Which qualities can this connection carry? Those that need at most the speed you have. | Leave some room: only count on a part of the measured speed. If nothing fits, take the lowest.
prompt: Choose the quality for the next piece. Fill in the blanks so every test passes.
node: user:Creator@0,0
node: cloud:Storage@1.3,0
node: inbox:Queue@0.2,1.3
node: cpu:Workers@1.3,2.4
node: globe:CDN@2.6,0
node: smartphone:Viewer@3.9,0
node: gauge:Player@3.9,1.6
step: 0>1=film,_in_parts +1 :: The video goes straight into the storage, part by part. A lost part is simply sent again.
step: 1>2=new_video 2>3=pieces_of_4_s :: It is cut into pieces, and the queue hands them out to many workers at once.
step: 3>1=240p,_720p,_1080p +3 :: Every piece is prepared in several qualities and stored.
step: 5>4=piece_1 4>1=miss 1~4 4~5=piece_1 +5 :: The first viewer in town waits for the storage. After that, the piece is kept nearby.
step: 5>4=piece_2,_1080p 4~5=fast 6=fast:_1080p +6 :: The next pieces come from around the corner. The player measures the speed and picks a high quality.
step: 6=slow:_240p ?6 5>4=piece_9,_240p 4~5 :: On the train the connection gets slow. The player takes smaller pieces, and the film goes on.
"""
QUALITIES = [(240, 0.5), (480, 1.5), (720, 3), (1080, 6)]  # height and megabits per second

def next_quality(speed, reserve):
    """speed: measured megabits per second, reserve: seconds already loaded"""
    if reserve < 5:  #_ reserve < 5
        return 240
    usable = speed * 0.8
    fits = [height for height, need in QUALITIES if need <= usable]  #_ need <= usable
    return max(fits, default=240)  #_ max(fits, default=240)
# test: next_quality(10, 20) == 1080
# test: next_quality(6, 20) == 720
# test: next_quality(10, 2) == 240
# test: next_quality(0.1, 30) == 240
# test: next_quality(2, 12) == 480

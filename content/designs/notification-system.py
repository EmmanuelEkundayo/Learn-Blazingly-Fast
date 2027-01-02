"""
Notification System
level: medium
group: Building blocks
tags: push, email, sms, queue, retry
lessons: system-design-notifications, message-queue-concepts, dead-letter-queues, idempotency
related: job-scheduler, rate-limiter, chat-app
task: Let every team send push messages, e-mails and texts through one service. Nothing may get lost, nobody should get a message twice, and users decide what they want.
idea: Accept the message, put it in a queue and answer at once. Workers for each channel send it at their own pace, try again after errors, and mark what has been sent.
eli5: A post office: you drop a letter in the box and go home. Inside, one desk handles planes and another trains, and if a door is shut the postman comes back later.
time: Accepted in 50 ms, delivered in seconds
space: 5.5 TB a year
must: Push, e-mail and text | Users can switch off kinds of messages | Templates in several languages
should: No message lost | No message twice, as far as possible | Urgent codes ahead of advertising
math: Average | 50 M messages a day ÷ 86,400 seconds | ≈ 580/s
math: Peak | 580/s × 10 | 5,800/s
math: History | 50 M × 365 days × 300 bytes | ≈ 5.5 TB a year
api: POST /notifications { id, user, template, data, priority } | The caller chooses the id, so sending the same request twice does no harm
api: PUT /users/{id}/preferences | What the user wants to receive, and when it should be quiet
store: notifications | id (key), user, channel, status, tries, sent_at | Shows what happened to each message
store: preferences | user, kind, channel, allowed, quiet hours | Asked before every message, so it is cached
store: devices | user, token, platform | Where push messages go. Deleted when Apple or Google reports a dead token
deep: One queue per channel | If the text message provider is slow, only its queue grows. Push messages and e-mails go on. Urgent messages have a queue of their own.
deep: Try again, but wisely | Wait 1, 2, 4, 8 seconds and so on, plus a random bit. After a few attempts, the message goes into a dead letter queue where people can look at it.
deep: Not twice | A worker can crash after sending but before noting it. Check the id before sending and pass it on to the provider. A very small risk remains, so aim for "at least once".
deep: Don't annoy people | Count messages per user and day, respect quiet hours in their time zone, and combine ten likes into one message.
choice: Coupling | Queues | Calling providers directly | A slow provider must not slow down the caller
choice: Guarantee | At least once, with a check | At most once | A lost login code is worse than a rare duplicate
choice: Workers | One pool per channel | One pool for all | One broken channel can't block the others
ask: A campaign goes to 10 million people. How do you protect the login codes? | Use a separate queue with lower priority and a speed limit for campaigns. Urgent messages never stand behind them.
ask: How do you know that a message has arrived? | Providers report back through webhooks. Store the status and measure the rate for each channel.
ask: A provider is down for an hour. | A circuit breaker stops the attempts, and a second provider takes over. The queue keeps what is left.
spot: Work that can be done after answering | Outside services that fail or are slow | The same event must reach several channels
trap: Sending while the user waits for the page | Trying again at once, a thousand times | Messages at 3 o'clock in the morning
hint: The waiting time doubles with every attempt: 1, 2, 4, 8 … Which operation does that? | It must not grow forever, so take the smaller of the value and the limit.
prompt: Decide when to try again. Fill in the blanks so every test passes.
node: shopping-cart:Shop@0,0
node: server:Notify API@1,1
node: settings:Preferences@1,2.3
node: inbox:Queues@2,1
node: cpu:Push worker@3,0
node: cpu:Mail worker@3,2
node: smartphone:Phone@4,0
node: mail:Mailbox@4,2
step: 0>1=order_shipped 1>2=may_we? 2~1=push,_mail :: The shop reports an event. The service looks up what this user wants to receive.
step: 1>3=both 1~0=accepted +0 :: Two messages go into the queues, and the shop can carry on at once.
step: 3>4 3>5 4>6=arrived +6 :: Each channel has its own workers. The push message arrives.
step: 5!7=timeout ?5 :: The mail provider doesn't answer. Nothing is lost: the message is still in the queue.
step: 5=wait_1_s,_2_s,_4_s 5!7 :: The worker tries again with growing pauses, so it doesn't add to the trouble.
step: 5>7=sent +7 5~3=done :: It works. Only now is the message removed from the queue.
"""
def next_try(attempt, now, base=1, limit=60, most=6):
    """When to send again after failed attempt number 1, 2, 3 … or None to give up."""
    if attempt >= most:  #_ attempt >= most
        return None
    wait = min(limit, base * 2 ** (attempt - 1))  #_ 2 ** (attempt - 1)
    return now + wait  #_ now + wait
# test: [next_try(a, 0) for a in (1, 2, 3, 4)] == [1, 2, 4, 8]
# test: next_try(5, 100, limit=10) == 110
# test: next_try(6, 0) is None
# test: next_try(2, 50, base=5) == 60

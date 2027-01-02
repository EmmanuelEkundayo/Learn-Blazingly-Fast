"""
AI Chat Service
level: hard
group: Data & compute
tags: llm, chatgpt, inference, gpu, streaming
lessons: server-sent-events, input-tokens, output-tokens, next-token-prediction, prefix-cache
related: chat-app, rate-limiter, job-scheduler
task: People chat with a large language model. Answers appear word by word, conversations are kept, and the expensive GPUs are never idle.
idea: The GPU is the scarce part. So let many answers grow in one batch at the same time, fill every gap at once, and don't work out the beginning of a conversation again.
eli5: A bus that stops at every corner: whoever has arrived gets off, and someone who is waiting gets on. It never waits for the last passenger before it sets off again.
time: First word in under 1 s
space: 400 GB of conversations a day
must: Answers appear while they are being written | Continue earlier conversations | Stop an answer
should: The first word comes quickly | GPUs are always busy | Fair shares for all users
math: Messages | 100 M a day ÷ 86,400 seconds | ≈ 1,200/s
math: Tokens | 1,200/s × 300 per answer | 360 k/s
math: GPUs | 360 k/s ÷ 2,000 tokens/s each | 180, twice that at the peak
math: Storage | 100 M × 4 KB | 400 GB a day
api: POST /chats/{id}/messages → stream | Server-sent events, one for each piece of text
api: POST /chats/{id}/stop | Frees the place on the GPU at once
store: messages | chat, number, role, text, tokens | The number of tokens is saved, to choose what still fits
store: notes of the model | beginning of the text → its internal state | On the GPU, short-lived. Saves reading it again
deep: One word after another | The model always works out just the next token. An answer of 300 tokens needs 300 rounds. That is why it can be shown while it is being written.
deep: Filling the bus at every stop | One answer takes 10 rounds, another 1,000. If the batch waited for the longest, most places would be empty. So after every round finished ones get off and new ones get on.
deep: Long conversations | The model forgets everything and gets the whole conversation each time. If it doesn't fit any more, keep the instructions and the latest messages, and summarise what was in between.
deep: The same beginning | The instructions are the same for everybody, and the history of a chat hardly changes. Keep the state worked out for them, and send a chat back to the same GPU.
choice: Transport | Server-sent events | WebSocket | Text flows in one direction, and that is simpler
choice: Batches | Changed in every round | Fixed groups | Several times as many answers from the same GPU
choice: Too much load | Queue and short answers | Accepting everybody | An overloaded GPU is slow for all
ask: How do you share fairly? | Count tokens, not requests: one question with a whole book costs as much as a thousand short ones.
ask: The connection breaks in the middle of an answer. | The server goes on and saves the text. When the app comes back, it gets what is missing.
ask: How do you keep harmful content out? | A small, fast model checks the question before and the answer while it is written. It can stop the stream.
spot: A scarce, expensive resource | Work of very different length | The result can be shown piece by piece
trap: Waiting for the whole answer before showing it | Counting requests instead of tokens | Sending the whole history forever
hint: Go through the messages from the newest to the oldest. When do you stop? | The instructions always stay. What is left of the limit for the messages?
prompt: Choose what the model gets to see. Fill in the blanks so every test passes.
node: user:You@0,1
node: server:Chat API@1.3,1
node: database:Messages@1.3,2.5
node: inbox:Queue@2.6,0
node: cpu:GPU|32 places@3.9,1
node: zap:Known beginnings@3.9,2.5
step: 0>1=and_in_French? 1>2=earlier_messages 2~1 :: The model remembers nothing, so the server collects what was said before.
step: 1>3=2,100_tokens 3>4=place_7_is_free *4 :: The request waits in a queue until one of the places on a GPU is free.
step: 5>4=known! +5 :: The first 2,000 tokens were already worked out for the last message. That saves most of the reading.
step: 4~1=Bon 1~0=Bon :: After every round there is a new token. It is shown right away.
step: 4~1=jour_! 1~0=Bonjour_! +0 4=place_7_free :: The answer is finished, and the place is free.
step: 3>4=next_one *4 1>2=save +2 :: In the very next round somebody else has it, while 31 other answers go on.
"""
def fit(messages, limit, count=len):
    """messages: (role, text), oldest first. Keeps the instructions and the newest ones that fit."""
    system = [m for m in messages if m[0] == "system"]
    rest = [m for m in messages if m[0] != "system"]
    left = limit - sum(count(text) for _, text in system)  #_ count(text) for _, text in system
    kept = []
    for role, text in reversed(rest):  #_ reversed(rest)
        if count(text) > left:  #_ count(text) > left
            break
        left -= count(text)
        kept.append((role, text))
    return system + kept[::-1]  #_ kept[::-1]
# setup: M = [("system", "be kind"), ("user", "aaaa"), ("assistant", "bbb"), ("user", "cc")]
# test: fit(M, 100) == M
# test: fit(M, 12) == [M[0], M[2], M[3]]
# test: fit(M, 11) == [M[0], M[3]]
# test: fit([("user", "abc")], 2) == []

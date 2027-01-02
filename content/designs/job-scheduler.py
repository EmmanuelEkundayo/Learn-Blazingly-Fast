"""
Job Scheduler
level: medium
group: Data & compute
tags: cron, airflow, queue, leases
lessons: job-queues, dead-letter-queues, idempotency
related: notification-system, online-judge, web-crawler
task: Run tasks at a given time or on a regular schedule, on many machines. Every task must run, even if a machine dies in the middle of it.
idea: Keep the tasks in a database, sorted by their next time. Workers don't take a task away, they borrow it for a while. If a worker dies, the loan ends and someone else does the work.
eli5: Chores hang on the fridge, each with a time. If you take a note, you write your name and "back by three" on it. If you aren't back by then, someone else may take it.
time: Starts within 1 s of its time
space: 10 GB for 10 M tasks
must: Once at a given time, or regularly | Cancel, and see what has run | Try again after errors
should: No task forgotten | Starts within a second | More workers means more throughput
math: Tasks | 10 M × 1 KB | 10 GB
math: Starts | 100 M a day ÷ 86,400 seconds | ≈ 1,200/s
math: At full hours | 1,200/s × 20 | 24 k/s
math: Workers | 1,200/s × 30 seconds each | 36 k at the same time
api: POST /jobs { what, run_at or cron, key } | The key prevents the same task from being created twice
api: DELETE /jobs/{id} | Cancels it, unless it is already running
api: GET /jobs/{id}/runs | When it ran, how long it took and what came out
store: jobs | id, what, cron, next_run, status | Index on next_run, so what is due comes first
store: runs | job, start, lease_until, worker, result | One row for each attempt
deep: Finding what is due | Ask once a second for rows with next_run in the past. Several schedulers can do this together if each skips rows that another has locked (SKIP LOCKED).
deep: Borrowing | The worker gets the task for 60 seconds and extends the loan while it is working. If it crashes, nobody extends it, and the task is free again.
deep: Running twice | A worker may be slow rather than dead. Then two of them work on the same task. Tasks must be able to cope with that, for example by a key for each run.
deep: The full hour | Everybody writes "0 * * * *". Spread tasks that need not be exact over a few minutes, and put everything into a queue, so that workers set the pace.
choice: Guarantee | At least once | Exactly once | Not possible if machines can fail. Tasks that can be repeated solve it
choice: Distribution | Workers fetch | The scheduler assigns | Whoever has time takes more, and nobody keeps a list of workers
choice: Store | SQL | Only Redis | Tasks must survive a restart
ask: How do tasks that depend on each other work? | Save which tasks each one is waiting for. When one is finished, start those for which nothing is missing any more: a topological order.
ask: The scheduler itself fails. | Run several. They share the work through locks in the database, and no task depends on a particular one.
ask: A task fails every time. | After a few attempts with growing pauses it goes into a dead letter queue, and somebody gets a message.
spot: Later, or every night at three | Long work outside of a request | Work must survive the failure of a machine
trap: Deleting the task before it is finished | Cron on a single server | Forgetting that 2:30 exists twice or not at all when the clocks change
hint: The task with the earliest time is on top of the heap. Is it due? | A borrowed task comes back after the loan. Put it into the heap again with the time at which the loan ends.
prompt: Lend tasks to workers. Fill in the blanks so every test passes.
node: user:Developer@0,1
node: server:Scheduler@1.3,1
node: database:Jobs@1.3,2.5
node: inbox:Queue@2.6,1
node: cpu:Worker 1@3.9,0
node: cpu:Worker 2@3.9,2
step: 0>1=report_at_3:00 1>2=save +2 1~0=ok :: A task is created. It is in the database, so it survives any restart.
step: 1>2=what_is_due? 2~1=report 1>3=report :: At three o'clock the scheduler finds it and puts it into the queue.
step: 3>4=yours_for_60_s *4 :: Worker 1 borrows the task for 60 seconds.
step: -4 3=loan_still_running ?3 :: Worker 1 crashes in the middle of it. Nobody has to notice.
step: 3=60_s_are_over 3>5=yours_for_60_s *5 :: The loan ends, and the task is free again. Worker 2 takes it.
step: 5~3=done 1>2=next:_3:00 +5 +2 :: This time it works. The next date, tomorrow at three, is already written down.
"""
from heapq import heappop, heappush

class Jobs:
    def __init__(self):
        self.heap, self.finished = [], set()

    def add(self, name, run_at):
        heappush(self.heap, (run_at, name))

    def borrow(self, now, seconds=60):
        """The next task that is due, or None."""
        while self.heap and self.heap[0][0] <= now:  #_ self.heap[0][0] <= now
            _, name = heappop(self.heap)
            if name in self.finished:  #_ name in self.finished
                continue
            heappush(self.heap, (now + seconds, name))  #_ now + seconds
            return name
        return None

    def done(self, name):
        self.finished.add(name)
# test: j = Jobs(); j.add("a", 10); [j.borrow(9), j.borrow(10), j.borrow(11)] == [None, "a", None]
# test: j = Jobs(); j.add("a", 0); j.borrow(0); j.borrow(60) == "a"
# test: j = Jobs(); j.add("a", 0); j.borrow(0); j.done("a"); j.borrow(60) is None
# test: j = Jobs(); j.add("b", 5); j.add("a", 3); [j.borrow(9), j.borrow(9)] == ["a", "b"]

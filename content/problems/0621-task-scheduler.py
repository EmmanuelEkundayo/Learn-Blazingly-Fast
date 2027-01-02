"""
621. Task Scheduler
level: medium
pattern: Heaps
tags: heap, greedy, queue
lessons: priority-queue, job-queues
task: Each letter is a task that takes one unit of time. After a task, the same letter must pause for n units. In how many units can all tasks be finished?
idea: Always run the available task with the most copies left, since it is the one that causes trouble later. A heap picks it, and a queue holds the tasks that are still pausing.
eli5: Wash up with a rule: never the same kind of dish twice in a row. Start with what you have the most of, or you end up with only plates and have to wait.
time: O(t) for t units of time, with at most 26 letters
space: O(1) for 26 letters
brute: At every unit, search all tasks for the best one that is allowed. | O(26 · t) | O(1)
spot: Pick the most frequent item first, with a waiting time | Items go away and come back later
trap: Idle time counts too | There is also a formula: (most copies - 1) · (n + 1) + number of letters with that many copies, but never less than the number of tasks
hint: Which task should you run first if you want to avoid idling at the end? | Where do you keep a task that may not run yet?
"""
from heapq import heapify, heappush, heappop
from collections import Counter, deque

def least_interval(tasks, n):
    ready = [(-c, t) for t, c in Counter(tasks).items()]
    heapify(ready)
    pausing, time, plan = deque(), 0, []
    while ready or pausing:  #_ ready or pausing
        time += 1
        if ready:
            left, task = heappop(ready)
            plan.append(task)  #: Unit {time}: run {task}, the ready task with the most copies.
            if left + 1 < 0:
                pausing.append((time + n, left + 1, task))  #_ time + n #: {-left - 1} more of {task} to do. It pauses until unit {time + n} is over.
        else:
            plan.append("·")  #: Unit {time}: everything that is left is pausing. Idle.
        if pausing and pausing[0][0] == time:
            heappush(ready, pausing.popleft()[1:])  #_ pausing.popleft()
    return time

# view: row([f'{t}×{-c}' for c, t in sorted(ready)], label='ready'), row([f'{t} after {u}' for u, _, t in pausing], label='pausing'), row(plan, now=len(plan) - 1)
# demo: least_interval(["A", "A", "A", "B", "B", "C"], 2)
# test: least_interval(["A", "A", "A", "B", "B", "B"], 2) == 8
# test: least_interval(["A", "C", "A", "B", "D", "B"], 1) == 6
# test: least_interval(["A", "A", "A", "B", "B", "B"], 3) == 10
# test: least_interval(["A"], 5) == 1

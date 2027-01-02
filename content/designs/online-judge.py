"""
Online Judge
level: medium
group: Data & compute
tags: leetcode, sandbox, containers, queue
lessons: job-queues, message-queue-concepts, sandbox, docker-internals
related: job-scheduler, leaderboard, rate-limiter
task: People send in code, you run it against tests and say whether it is right. The code comes from strangers and can contain anything, from endless loops to attacks.
idea: Never run foreign code next to your own. Put each submission in a queue, run it in a throwaway box without network and with strict limits, and compare the output.
eli5: A chemistry teacher doesn't let you mix unknown liquids in the classroom. There is a glass box for that, and it is cleaned after every experiment.
time: Result in under 5 s
space: 500 GB of code a year
must: Run code in several languages | Say: right, wrong, too slow, crashed | Ranking during a contest
should: Foreign code can't do any harm | Fair: the same limits for all | Copes with the start of a contest
math: Usual | 1 M submissions a day ÷ 86,400 seconds | ≈ 12/s
math: Contest | 100 k people × 1 submission ÷ 300 seconds | ≈ 330/s
math: Machines in a contest | 330/s × 3 seconds ÷ 8 boxes each | ≈ 124
math: Code | 1 M a day × 365 × 1.4 KB | ≈ 500 GB a year
api: POST /submissions { problem, language, code } → id | Accepts it and answers at once
api: GET /submissions/{id} | Waiting, running, or the result
store: submissions | id, user, problem, code, status, time, memory | The code itself is small enough for the database
store: tests | problem → inputs and expected outputs | In object storage, and a copy on every machine
deep: The box | A container without network, with a read-only disk, a limit for memory and processes, and only a few allowed system calls. A light virtual machine around it protects you if the container has a hole.
deep: Endless loops | Limit the processor time, and the time on the clock too, because a program can also just sleep. Then kill the whole group of processes, not only the first one.
deep: Starting fast | Starting a container takes a second, which is too long. Keep a few warm ones ready for each language. Each is used once and thrown away.
deep: The start of a contest | The queue takes the rush. Machines are started ten minutes before, because the time is known. Show the place in the queue, so people don't submit again.
choice: Isolation | Container in a light VM | Container alone | They share a kernel with others, and here the code is hostile
choice: Running | Queue and workers | Within the web request | A rush makes people wait instead of bringing the site down
choice: Tests | Stop at the first mistake | Always run all | Wrong answers are the most common, and this saves machines
ask: How do you compare results that can differ? | Ignore spaces at the ends of lines. For numbers allow a small difference, and for problems with several right answers write a checking program.
ask: A machine is slower than another. Is that fair? | Use the same type of machine for a contest and run only as many boxes as it has cores. Try again if the result is close to the limit.
ask: How do you find copied solutions? | Afterwards: rename all variables, compare the structure of the programs, and show pairs that are too similar to a person.
spot: Running code from strangers | Work that takes seconds and comes in waves | Results must be comparable
trap: Running code with access to your network or database | Measuring only processor time | Sending the expected results into the box
hint: What do you check first? Whether the program finished in time at all. | Compare the outputs without spaces at the ends of lines.
prompt: Give the verdict. Fill in the blanks so every test passes.
node: user:Learner@0,1.3
node: server:API@1.2,1.3
node: inbox:Queue@2.4,1.3
node: box:Box|no network@3.7,1.3
node: file-text:Tests@3.7,0
node: database:Results@2.4,2.8
step: 0>1=my_solution 1>2=no._51 1~0=waiting :: The code goes into the queue. The learner sees at once that it has arrived.
step: 2>3=no._51 4>3=inputs *3 :: A fresh box takes it. It has no network, little memory and just two seconds.
step: 3=test_1_✓_test_2_✓ 3>5=right,_40_ms +3 :: The outputs are compared outside the box, so that the program never sees the expected ones.
step: 5>1 1~0=accepted +0 3=thrown_away #3 :: The result goes back, and the box is thrown away.
step: 2>3 3=while_True:_… ?3 :: The next one contains an endless loop.
step: 3=2_s:_stopped -3 3>5=too_slow 5>1 1~0=time_limit :: After two seconds everything in the box is stopped. Nobody else has noticed.
"""
def same(a, b):
    lines = lambda text: [line.rstrip() for line in text.rstrip().split("\n")]  #_ line.rstrip()
    return lines(a) == lines(b)

def judge(tests, run, limit_ms=2000):
    """run(input) returns (output, milliseconds, crashed). Stops at the first mistake."""
    for number, (given, expected) in enumerate(tests, 1):
        output, ms, crashed = run(given)
        if ms > limit_ms:  #_ ms > limit_ms
            return f"too slow on test {number}"
        if crashed:
            return f"crashed on test {number}"
        if not same(output, expected):  #_ not same(output, expected)
            return f"wrong on test {number}"
    return "accepted"
# setup: T = [("1", "2"), ("5", "10\n")]
# test: judge(T, lambda x: (str(int(x) * 2) + " \n", 5, False)) == "accepted"
# test: judge(T, lambda x: ("2", 5, False)) == "wrong on test 2"
# test: judge(T, lambda x: ("", 2001, True)) == "too slow on test 1"
# test: judge(T, lambda x: ("", 3, True)) == "crashed on test 1"

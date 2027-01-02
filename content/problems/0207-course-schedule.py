"""
207. Course Schedule
level: medium
pattern: Graphs
tags: topological-sort, depth-first-search, breadth-first-search
lessons: topological-sort-kahns, cycle-detection-directed
name: Kahn's algorithm
task: There are n courses, and pairs [a, b] say that b must be taken before a. Can all courses be finished?
idea: Take any course that waits for nothing, cross it off, and see which courses it releases. If everything gets crossed off, it works; a circle of requirements never gets released.
eli5: Getting dressed: put on whatever has nothing left before it. If socks wait for shoes and shoes wait for socks, you are stuck.
time: O(courses + pairs)
space: O(courses + pairs)
brute: From each course, follow the requirements and look for a way back. | O(courses · pairs) | O(courses)
spot: Things depend on each other | The question is whether an order exists
trap: [a, b] means the arrow goes from b to a | Count what you finished; the queue being empty proves nothing by itself
hint: Which course could you take first? | What does taking it change for the other courses?
"""
from collections import deque

def can_finish(n, pairs):
    after, waits = {i: [] for i in range(n)}, [0] * n
    for a, b in pairs:
        after[b].append(a)  #_ after[b].append(a)
        waits[a] += 1
    queue = deque(i for i in range(n) if waits[i] == 0)  #_ waits[i] == 0 #: waits counts the open requirements of each course. Free to take right away: {list(queue)}.
    done = []
    while queue:
        course = queue.popleft()
        done.append(course)
        for other in after[course]:
            waits[other] -= 1  #_ waits[other] -= 1
            if waits[other] == 0:
                queue.append(other)
        freed = [o for o in after[course] if waits[o] == 0]  #: Take course {course}. {"That frees " + " and ".join(map(str, freed)) + "." if freed else "It frees no other course."}
    return len(done) == n  #_ len(done) == n #: {f"All {n} courses are done" if len(done) == n else f"Only {len(done)} of {n} courses could be taken, so the others wait for each other in a circle"}.

# view: net(n, [(b, a) for a, b in pairs], directed=True, layers=True, hot=course, seen=list(queue), done=done, caps=dict(enumerate(waits))), row(list(queue), label='ready'), row(done)
# demo: can_finish(6, [[2, 0], [2, 1], [3, 2], [4, 2], [5, 3], [5, 4]])
# test: can_finish(2, [[1, 0]]) is True
# test: can_finish(2, [[1, 0], [0, 1]]) is False
# test: can_finish(4, [[1, 0], [2, 1], [3, 2], [1, 3]]) is False
# test: can_finish(3, []) is True

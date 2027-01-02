"""
210. Course Schedule II
level: medium
pattern: Graphs
slug: course-schedule-ii
tags: topological-sort, depth-first-search
lessons: topological-sort-dfs, cycle-detection-directed
name: Depth-first topological sort
task: There are n courses, and pairs [a, b] say that b must come before a. Return an order in which all courses can be taken, or an empty list if there is none.
idea: Go down into the requirements of a course first and write the course down only when all of them are written. Meeting a course you are still working on means a circle.
eli5: Before you cook a dish, cook everything it needs, and for that everything it needs in turn. Write down each thing the moment it is ready.
time: O(courses + pairs)
space: O(courses + pairs)
brute: Try all orders. | O(n!) | O(n)
spot: You need an order that respects dependencies | Requirements can be explored recursively
trap: You need three states: untouched, in progress, finished | Write a course down after its requirements, not before
hint: When may a course be added to the list? | How do you notice that a course depends on itself in a roundabout way?
"""
def find_order(n, pairs):
    needs = {i: [] for i in range(n)}
    for a, b in pairs:
        needs[a].append(b)  #_ needs[a].append(b)
    state, order = {}, []
    def finish(course):
        if state.get(course) == "open":  #_ state.get(course) == "open"
            return False  #: Course {course} is still in progress. We went in a circle, so no order exists.
        if state.get(course) == "done":
            return True
        state[course] = "open"  #: Look at course {course}. It needs {" and ".join(map(str, needs[course])) or "nothing"} first.
        if not all(finish(b) for b in needs[course]):  #_ finish(b)
            return False
        state[course] = "done"
        order.append(course)  #_ order.append(course) #: Everything before {course} is on the list, so add it.
        return True
    return order if all(finish(i) for i in range(n)) else []

# view: net(n, [(b, a) for a, b in pairs], directed=True, layers=True, hot=course, seen=[c for c, s in state.items() if s == 'open'], done=[c for c, s in state.items() if s == 'done']), row(order)
# demo: find_order(5, [[0, 2], [0, 1], [2, 3], [1, 3], [4, 0]])
# test: find_order(2, [[1, 0]]) == [0, 1]
# test: find_order(2, [[1, 0], [0, 1]]) == []
# test: o = find_order(4, [[1, 0], [2, 0], [3, 1], [3, 2]]); o[0] == 0 and o[-1] == 3 and len(o) == 4
# test: find_order(1, []) == [0]

"""
332. Reconstruct Itinerary
level: hard
pattern: Weighted Graphs
tags: euler-path, depth-first-search
lessons: euler-path, dfs-postorder
name: Euler path
task: You have a pile of flight tickets, each from one airport to another. Starting at JFK, use every ticket exactly once. If several routes work, return the one that comes first alphabetically.
idea: Fly until you are stuck, always taking the alphabetically first ticket. The place where you get stuck is the end of the route, so write the route from back to front while stepping back.
eli5: Draw a figure without lifting the pen. Follow lines until you cannot go on; that must be the end. Detours you missed get inserted on the way back.
time: O(tickets · log tickets)
space: O(tickets)
brute: Try all orders of the tickets with backtracking. | O(n!) | O(n)
spot: Every edge, not every node, is used exactly once | A dead end can only be the end of the route
trap: Add an airport after all its tickets are used, then reverse the list | Simply choosing the first ticket and writing forward can end in a dead end
hint: If you get stuck while tickets are left, what do you know about that airport? | In which order do you learn the airports of the route?
"""
def find_itinerary(tickets):
    flights = {}
    for a, b in sorted(tickets, reverse=True):  #_ reverse=True
        flights.setdefault(a, []).append(b)
    stack, route = ["JFK"], []
    while stack:
        here = stack[-1]
        if flights.get(here):
            stack.append(flights[here].pop())  #_ flights[here].pop() #: Use the ticket {here} → {stack[-1]}, the alphabetically first one that is left.
            used = (here, stack[-1])
        else:
            route.append(stack.pop())  #_ stack.pop() #: No ticket leaves {here} any more, so it comes last among what is open. Step back.
    return route[::-1]  #_ ::-1

# view: net(sorted({x for t in tickets for x in t}), tickets, directed=True, hot=stack[-1] if stack else None, on={**{t: 'd' for t in trail(used)}}), row(stack, label='on the way'), row(route[::-1], label='route')
# demo: find_itinerary([["JFK", "ATL"], ["JFK", "SFO"], ["SFO", "JFK"], ["SFO", "LHR"], ["LHR", "SFO"]])
# test: find_itinerary([["MUC", "LHR"], ["JFK", "MUC"], ["SFO", "SJC"], ["LHR", "SFO"]]) == ["JFK", "MUC", "LHR", "SFO", "SJC"]
# test: find_itinerary([["JFK", "SFO"], ["JFK", "ATL"], ["SFO", "ATL"], ["ATL", "JFK"], ["ATL", "SFO"]]) == ["JFK", "ATL", "JFK", "SFO", "ATL", "SFO"]
# test: find_itinerary([["JFK", "KUL"], ["JFK", "NRT"], ["NRT", "JFK"]]) == ["JFK", "NRT", "JFK", "KUL"]

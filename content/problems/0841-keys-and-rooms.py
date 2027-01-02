"""
841. Keys and Rooms
level: medium
pattern: Graphs
tags: graph, depth-first-search
lessons: dfs-graph, breadth-first-search
task: All rooms are locked except room 0. In every room lie keys to other rooms. Can you get into all of them?
idea: A key is an arrow from one room to another. Follow all arrows from room 0 and count how many rooms you reach.
eli5: Open a room, put all its keys on your key ring, and open the next door you can. In the end, check whether a door is still closed.
time: O(rooms + keys)
space: O(rooms)
brute: Go through all rooms again and again until no new one opens. | O(rooms · keys) | O(rooms)
spot: What can be reached from a starting point? | Things that unlock other things
trap: Keys can lead back to rooms you know, so remember the visited ones | Room 0 counts as visited from the beginning
hint: Which data structure holds the keys you have not used yet? | When do you put a room on the list of visited ones?
"""
def can_visit_all_rooms(rooms):
    seen, stack = {0}, [0]  #_ {0}
    while stack:
        room = stack.pop()
        new = [key for key in rooms[room] if key not in seen]  #_ key not in seen
        seen.update(new)
        stack += new  #_ stack += new #: Room {room} holds {"the keys " + str(rooms[room]) if rooms[room] else "no keys"}. {f"New: {new}" if new else "None of them is new"}.
    return len(seen) == len(rooms)  #_ len(seen) == len(rooms) #: {len(seen)} of {len(rooms)} rooms were opened.

# view: net(len(rooms), dict(enumerate(rooms)), directed=True, hot=room, seen=stack, done=seen), row(stack, label='keys to try')
# demo: can_visit_all_rooms([[1, 3], [4], [5], [1, 2], [0], []])
# test: can_visit_all_rooms([[1], [2], [3], []]) is True
# test: can_visit_all_rooms([[1, 3], [3, 0, 1], [2], [0]]) is False
# test: can_visit_all_rooms([[]]) is True

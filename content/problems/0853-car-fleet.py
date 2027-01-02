"""
853. Car Fleet
level: medium
pattern: Stack
tags: array, sorting, monotonic-stack
lessons: monotonic-stack
task: Cars drive to the same destination on a one-lane road, each with its own start position and speed. A faster car that catches up must slow down and joins the one in front. How many groups arrive?
idea: Ignore the others for a moment and compute when each car would arrive alone. Look at the cars from the front: a car that would arrive no later than the group ahead catches it, otherwise it leads a new group.
eli5: Kids run to a wall in a narrow corridor and cannot overtake. Whoever would get there sooner than the one in front ends up walking right behind.
time: O(n log n)
space: O(n)
brute: Simulate the drive in small time steps. | O(n · time) | O(n)
spot: Nobody can overtake, so the order never changes | Only the element in front decides what happens to you
trap: Sort by position and start with the car closest to the target | Two cars that arrive at the same moment form one group
hint: When would a car arrive if the road were empty? | Starting with the car nearest to the target, when does the next one form its own group?
"""
def car_fleet(target, position, speed):
    cars = sorted(zip(position, speed), reverse=True)  #: Order the cars from the front of the road to the back: {cars}.
    groups = []
    for i, (p, v) in enumerate(cars):
        arrives = (target - p) / v  #_ (target - p) / v #: Alone, the car at {p} with speed {v} needs ({target} - {p}) / {v} = {arrives:g} hours.
        if not groups or arrives > groups[-1]:  #_ arrives > groups[-1]
            groups.append(arrives)  #: {"Nobody is ahead of it" if len(groups) == 1 else "That is later than the group ahead"}, so it leads group number {len(groups)}.
        else:
            pass  #: The group ahead needs {groups[-1]:g} hours, so this car catches up and joins it.
    return len(groups)

# view: row([p for p, _ in cars], label='position', i=i), row([v for _, v in cars], label='speed', hot=i), row(groups, label='group hours')
# demo: car_fleet(12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3])
# test: car_fleet(12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]) == 3
# test: car_fleet(10, [3], [3]) == 1
# test: car_fleet(100, [0, 2, 4], [4, 2, 1]) == 1

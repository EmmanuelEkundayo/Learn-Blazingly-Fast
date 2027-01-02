"""
134. Gas Station
level: medium
pattern: Greedy
tags: array
lessons: kadanes-algorithm, prefix-sum
task: Gas stations stand in a circle. Each gives some gas, and driving to the next costs some. Find the station from which you can go around once with an empty tank at the start, or return -1.
idea: If you run dry between a and b, no station in between is a good start either, because you arrived there with something in the tank. So continue the search right after the failure.
eli5: Plan a round trip on a budget. If you go broke on day 5, starting on day 2 or 3 would not have helped; you had money left when you passed them.
time: O(n)
space: O(1)
brute: Simulate the trip from every station. | O(n²) | O(1)
spot: A circle where the sum must never fall below zero | A failure rules out many starts at once
trap: If the total gas is less than the total cost, there is no solution | If it is enough, the last candidate is correct without driving the rest
hint: When is a trip impossible from every start? | If you fail at station 4 after starting at 1, can 2 or 3 work?
"""
def can_complete_circuit(gas, cost):
    if sum(gas) < sum(cost):  #_ sum(gas) < sum(cost)
        return -1
    start = tank = 0  #: In total there are {sum(gas)} units of gas for {sum(cost)} units of road. So some start works.
    for i in range(len(gas)):
        tank += gas[i] - cost[i]  #_ gas[i] - cost[i] #: Station {i}: take {gas[i]}, use {cost[i]}. The tank holds {tank}.
        if tank < 0:
            start, tank = i + 1, 0  #_ i + 1 #: The tank ran dry, so every start up to {i} fails. Try station {i + 1} with an empty tank.
    return start

# view: row(gas, i=i, done=start), row(cost, hot=i), row([g - c for g, c in zip(gas, cost)], label='left over', hot=i), show(tank=tank, start=start)
# demo: can_complete_circuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2])
# test: can_complete_circuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]) == 3
# test: can_complete_circuit([2, 3, 4], [3, 4, 3]) == -1
# test: can_complete_circuit([5, 1, 2, 3, 4], [4, 4, 1, 5, 1]) == 4

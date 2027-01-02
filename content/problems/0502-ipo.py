"""
502. IPO
level: hard
pattern: Heaps
tags: array, greedy, sorting
lessons: heap-operations, priority-queue
name: Always the best project you can afford
task: You have some money and may do up to k projects, one after the other. Each needs a certain amount to start and brings a profit on top of your money. End with as much money as possible.
idea: Of all projects you can afford now, take the one with the largest profit. More money never closes a door, it only opens new ones.
eli5: In a game, you buy the best tool you can afford. It earns you more, and with that even better tools come within reach.
time: O(n log n)
space: O(n)
brute: In each round, search all projects for the best affordable one. | O(k · n) | O(n)
spot: What you can choose from grows with every step | Repeatedly take the largest
trap: Sort by what a project needs, not by its profit | Stop if you can't afford anything
hint: Which projects are interesting at this moment? | When your money grows, which projects join them? Sorting helps you find them.
"""
from heapq import heappush, heappop

def find_maximized_capital(k, money, profits, needs):
    projects, i = sorted(zip(needs, profits)), 0  #_ sorted(zip(needs, profits))
    possible = []
    for _ in range(k):
        while i < len(projects) and projects[i][0] <= money:  #_ projects[i][0] <= money
            heappush(possible, -projects[i][1])  #_ -projects[i][1] #: With {money} you can afford the project that needs {projects[i][0]}. Its profit {projects[i][1]} goes in the heap.
            i += 1
        if not possible:
            break
        gain = -heappop(possible)
        money += gain  #_ money += gain #: Do the project with the largest profit, {gain}. Now you have {money}.
    return money

# view: row([f'{n} → +{p}' for n, p in projects], label='needs → profit', hot=i, dim=range(i or 0)), heap([-x for x in possible]), show(money=money)
# demo: find_maximized_capital(3, 1, [1, 2, 3, 5, 9], [0, 1, 1, 4, 9])
# test: find_maximized_capital(2, 0, [1, 2, 3], [0, 1, 1]) == 4
# test: find_maximized_capital(3, 0, [1, 2, 3], [0, 1, 2]) == 6
# test: find_maximized_capital(1, 0, [1, 2, 3], [1, 1, 2]) == 0

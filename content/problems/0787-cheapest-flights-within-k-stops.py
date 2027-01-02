"""
787. Cheapest Flights Within K Stops
level: medium
pattern: Weighted Graphs
slug: cheapest-flights-within-k-stops
tags: shortest-path, dynamic-programming
lessons: bellman-ford, dijkstra
name: Bellman-Ford with limited rounds
task: Flights have a start, a destination and a price. Find the cheapest way between two cities with at most k stops on the way, or -1.
idea: At most k stops means at most k + 1 flights. So do k + 1 rounds: in each one, every known city offers its flights once, based on the prices of the round before.
eli5: Each round you may board one more plane. After three rounds you know the cheapest way to every city with at most three flights.
time: O(k · flights)
space: O(cities)
brute: Try every route with at most k stops. | O(citiesᵏ) | O(k)
spot: Shortest way with a limit on the number of steps | Each round adds one step
trap: Read from a copy of the last round's prices, or a round could use two flights in a row | Plain Dijkstra may throw away an expensive way that has fewer stops
hint: How many flights are allowed with k stops? | If you know the best prices with two flights, how do you get those with three?
"""
def find_cheapest(n, flights, src, dst, k):
    price = [float("inf")] * n
    price[src] = 0  #: City {src} costs nothing, all others are unknown.
    for round_ in range(1, k + 2):  #_ k + 2
        before = price[:]  #_ price[:]
        for a, b, cost in flights:
            if before[a] + cost < price[b]:  #_ before[a] + cost
                price[b] = before[a] + cost  #: Round {round_}: fly {a} → {b} for {cost}. City {b} now costs {price[b]}.
    return price[dst] if price[dst] < float("inf") else -1

# view: net(n, flights, directed=True, hot=b, on={(a, b): 'a'}, seen=[src], caps={i: p for i, p in enumerate(price) if p < float('inf')}), row(price, done=dst), show(round=round_)
# demo: find_cheapest(4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 2, 5], [0, 3, 9]], 0, 3, 1)
# test: find_cheapest(4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1) == 700
# test: find_cheapest(3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1) == 200
# test: find_cheapest(3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0) == 500
# test: find_cheapest(2, [], 0, 1, 3) == -1

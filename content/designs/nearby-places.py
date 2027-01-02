"""
Nearby Places
level: medium
group: Search & location
tags: yelp, google-maps, geohash, quadtree
lessons: database-indexing, redis-caching-patterns, database-replication
related: ride-hailing, autocomplete, distributed-cache
task: Show restaurants within two kilometres of a person, sorted by distance, for 200 million places around the world.
idea: Divide the map into small squares with names. Then "what is near me" becomes "which places have one of these nine names", which an ordinary index can answer.
eli5: To find a friend in a huge field, you divide it with ropes into squares. You only look in your own square and the eight around it.
time: Under 100 ms
space: 100 GB of places
must: Places within a distance | Filter by kind and opening times | Owners add and change places
should: Fast everywhere in the world | New places may appear with a delay | Much more reading than writing
math: Places | 200 M × 500 bytes | 100 GB
math: Index | 200 M × 30 bytes | 6 GB, fits in memory
math: Searches | 100 M users × 5 a day ÷ 86,400 seconds | ≈ 5,800/s
api: GET /places?lat&lng&radius&kind | Places with their distance, nearest first
api: PUT /places/{id} | For owners. Appears in the search after some minutes
store: places | id, name, lat, lng, kind, hours | The source of truth, in an SQL database
store: index | name of the square, place id | Sorted by name, so a square is one range
deep: Why not simply compare latitude and longitude? | An index on latitude finds a strip around the whole world. The database must still go through all places in it. Squares use both directions in a single value.
deep: Geohash | Halve the world again and again: left or right, lower or upper. Each answer is a bit. Places with the same beginning are close together. Six characters are about one kilometre.
deep: The neighbours | Someone at the edge of a square has the nearest restaurant on the other side. So always read the eight squares around as well, and then work out the exact distances.
deep: City and desert | Equal squares are overfull in Tokyo and empty in the Sahara. A quadtree divides only squares with more than 100 places. With geohash, choose the length to fit the radius.
choice: Index | Geohash | Quadtree | Works in any database, is easy to change. A quadtree suits uneven data better
choice: Distance | Worked out after reading the squares | In the database query | A few hundred places are quickly calculated
choice: Scaling | Copies for reading | Dividing by region | 6 GB fit on each machine, and regions have very different loads
ask: There are too few results in two kilometres. | Go one character shorter: the squares become larger. Repeat until there are enough.
ask: How do you show places that move, like friends? | Keep the position in memory with an expiry time, and write to a stream instead of the database.
ask: How do you cache it? | By square, not by exact position. Everybody in the same square asks the same question.
spot: Near me | Two values must be searched at the same time | Positions that rarely change
trap: Forgetting the squares next door | Calculating the distance to all places | Degrees of longitude are shorter near the poles
hint: In which square does a position lie? Divide by the size and round down. | Besides your own square there are eight around it: -1, 0 and +1 in both directions.
prompt: Search with a grid. Fill in the blanks so every test passes.
node: smartphone:You@0,1
node: server:Search@1.3,1
node: map-pin:Squares|name → places@2.6,0
node: database:Places@2.6,2
node: store:Owner@0,2.6
step: 0>1=where_can_I_eat? 1=square_u33db :: Your position becomes the name of a square on the map.
step: 1>2=u33db_+_8_around *2 :: The search reads this square and the eight around it, because the nearest place may be just across the line.
step: 2~1=70_places 1>3=details 3~1 :: That leaves 70 places instead of 200 million.
step: 1=distance,_open? 1~0=12_within_2_km +0 :: Now the exact distances are worked out, and those that are too far or closed drop out.
step: 4>1=we_moved 1>3=save +3 :: An owner changes the address. The database is updated at once.
step: 3>2=later +2 :: The index follows a few minutes later. Nobody minds.
"""
from math import dist

def square(point, size):
    return int(point[0] // size), int(point[1] // size)  #_ int(point[1] // size)

def index(places, size):
    grid = {}
    for name, point in places.items():
        grid.setdefault(square(point, size), []).append(name)
    return grid

def nearby(me, radius, places, grid):
    x, y = square(me, radius)
    around = [(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)]  #_ x + dx, y + dy
    found = [name for s in around for name in grid.get(s, [])]
    close = [name for name in found if dist(me, places[name]) <= radius]  #_ dist(me, places[name]) <= radius
    return sorted(close, key=lambda name: dist(me, places[name]))
# setup: P = {"cafe": (1, 1), "bar": (2.1, 1), "far": (9, 9), "edge": (-0.5, 1)}
# test: nearby((1.5, 1), 2, P, index(P, 2)) == ["cafe", "bar", "edge"]
# test: nearby((9, 8), 2, P, index(P, 2)) == ["far"]
# test: nearby((5, 5), 2, P, index(P, 2)) == []

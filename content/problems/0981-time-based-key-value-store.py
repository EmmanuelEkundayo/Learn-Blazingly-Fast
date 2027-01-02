"""
981. Time Based Key-Value Store
level: medium
pattern: Binary Search
slug: time-based-key-value-store
tags: hash-table, design
lessons: binary-search, timeseries-databases
task: Store values under a key together with a time. A lookup gives a key and a time and returns the value that was current then: the one with the latest time that is not after it. Times only ever increase.
idea: Because times only increase, each key's list is already sorted. A lookup is a binary search for the last entry whose time is not too late.
eli5: A diary has one line per day. To know what you thought on the 12th when that page is empty, go back to the last line written before it.
time: O(1) to set, O(log n) to get
space: O(n)
brute: Scan the list of a key from the end. | O(n) per lookup | O(n)
spot: "The latest entry not after time t" | New entries arrive in sorted order
trap: If even the first entry is too late, there is no value: return "" | Search for the last time ≤ t, not for an exact match
hint: In what order are the entries of one key? | You want the last entry that is not too late. Which border does that describe?
"""
class TimeMap:
    def __init__(self):
        self.data = {}

    def set(self, key, value, time):
        self.data.setdefault(key, []).append((time, value))  #: Store "{value}" for {key} at time {time}. The list stays sorted by itself.

    def get(self, key, time):
        entries, answer = self.data.get(key, []), ""
        low, high = 0, len(entries) - 1  #: Which value did {key} have at time {time}?
        while low <= high:
            mid = (low + high) // 2
            if entries[mid][0] <= time:  #_ entries[mid][0] <= time
                answer = entries[mid][1]  #: Time {entries[mid][0]} is not too late. "{answer}" is a candidate, but a later one may fit too.
                low = mid + 1  #_ mid + 1
            else:
                high = mid - 1  #: Time {entries[mid][0]} is after {time}. Look earlier.
        return answer

# view: row([f'{t}: {v}' for t, v in self.data[key]], label='entries', low=low if entries else None, mid=mid if entries else None, high=high if entries else None), show(time=time, answer=answer)
# demo: m = TimeMap()
# demo: m.set("mood", "tired", 1); m.set("mood", "fine", 4); m.set("mood", "happy", 9); m.set("mood", "calm", 12)
# demo: m.get("mood", 7)
# test: m = TimeMap(); m.set("foo", "bar", 1); m.get("foo", 1) == "bar"
# test: m = TimeMap(); m.set("foo", "bar", 1); m.set("foo", "bar2", 4); (m.get("foo", 3), m.get("foo", 5)) == ("bar", "bar2")
# test: m = TimeMap(); m.set("love", "high", 10); m.get("love", 5) == ""
# test: TimeMap().get("nothing", 3) == ""

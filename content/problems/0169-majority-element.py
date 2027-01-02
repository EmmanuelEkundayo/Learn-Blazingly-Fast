"""
169. Majority Element
level: easy
pattern: Arrays & Hashing
tags: array, boyer-moore
lessons: boyer-moore-voting
name: Boyer-Moore voting
task: One value fills more than half of a list. Find it, ideally without extra memory.
idea: Let different values cancel each other out. The majority has more copies than all the others together, so it is still standing at the end.
eli5: In a room where every two people from different teams leave together, the team that had more than half of the people is the only one left.
time: O(n)
space: O(1)
brute: Count every value in a dictionary. | O(n) | O(n)
spot: A value is guaranteed to occur more than n / 2 times | You are asked for constant space
trap: If a majority is not guaranteed, count the winner again to confirm it | When the lead is zero, take the current value as the new candidate before counting it
hint: What happens if you remove one majority value and one other value? | Which two things do you need to keep while you walk the list?
"""
def majority_element(nums):
    lead = 0
    for i, x in enumerate(nums):
        if lead == 0:
            leader = x  #_ x #: Nobody is in the lead, so {x} becomes the candidate.
        lead += 1 if x == leader else -1  #_ x == leader #: {x} is {"the candidate" if x == leader else "someone else"}: the lead goes to {lead}.
    return leader  #: {leader} survives all the cancelling, so it is the majority.

# view: row(nums, i=i), show(leader=leader, lead=lead)
# demo: majority_element([2, 7, 7, 2, 2, 7, 7])
# test: majority_element([3, 2, 3]) == 3
# test: majority_element([2, 2, 1, 1, 1, 2, 2]) == 2
# test: majority_element([5]) == 5

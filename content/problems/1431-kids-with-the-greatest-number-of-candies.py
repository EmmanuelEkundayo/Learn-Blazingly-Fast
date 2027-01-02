"""
1431. Kids With the Greatest Number of Candies
level: easy
pattern: Arrays & Hashing
tags: array
lessons: kadanes-algorithm
name: Compare with the maximum
task: Every child has some candies, and you have a few extra. Say for each child whether it would have the most of all (ties count) if it got all the extra ones.
idea: Only the largest number matters. Find it once, then compare each child's candies plus the extra ones with it.
eli5: Mark the tallest child's height on the door. Then let each child try with the same box under its feet and see who reaches the mark.
time: O(n)
space: O(1) besides the answer
brute: Compare every child with all the others. | O(n²) | O(1)
spot: Everybody is compared with the same value | That value does not change along the way
trap: A tie counts as the most | Give the extra candies to one child at a time, not to all of them
hint: Which single number do you need to know about the whole group? | Work it out once, before the loop.
"""
def kids_with_candies(candies, extra):
    most = max(candies)  #_ max(candies) #: The most any child has now is {most}.
    out = []
    for i, c in enumerate(candies):
        out.append(c + extra >= most)  #_ c + extra >= most #: {c} + {extra} = {c + extra}. That is {"enough" if out[-1] else "less than " + str(most)}.
    return out

# view: bars(candies, i=i, goal=most, done=[j for j, ok in enumerate(out or []) if ok]), row(out), show(extra=extra, most=most)
# demo: kids_with_candies([2, 3, 5, 1, 3], 3)
# test: kids_with_candies([2, 3, 5, 1, 3], 3) == [True, True, True, False, True]
# test: kids_with_candies([4, 2, 1, 1, 2], 1) == [True, False, False, False, False]
# test: kids_with_candies([12, 1, 12], 10) == [True, False, True]

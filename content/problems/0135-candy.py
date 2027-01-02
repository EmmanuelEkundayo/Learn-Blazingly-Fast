"""
135. Candy
level: hard
pattern: Greedy
tags: array
lessons: two-pointers
name: Two passes
task: Children stand in a row, each with a rating. Everybody gets at least one candy, and a child with a higher rating than a neighbour gets more than that neighbour. How few candies are enough?
idea: Split the rule in two. Going right, compare each child with the left neighbour; going left, with the right neighbour. Keeping the larger number satisfies both halves.
eli5: First everybody checks only the child on the left, then everybody checks only the child on the right, and nobody gives candies back.
time: O(n)
space: O(n)
brute: Hand out candies again and again until nobody complains. | O(n²) | O(n)
spot: A rule looks in two directions | Each direction alone is simple
trap: In the second pass, take the maximum instead of overwriting | Equal ratings have no rule between them
hint: What if the rule only applied to the left neighbour? | How can you add the other direction without breaking the first?
"""
def candy(ratings):
    n = len(ratings)
    give = [1] * n  #: Everybody gets one candy.
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:  #_ ratings[i] > ratings[i - 1]
            give[i] = give[i - 1] + 1  #: To the right: child {i} is rated higher than the left neighbour, so it gets {give[i]}.
    for i in range(n - 2, -1, -1):  #_ n - 2, -1, -1
        if ratings[i] > ratings[i + 1]:
            give[i] = max(give[i], give[i + 1] + 1)  #_ give[i], give[i + 1] + 1 #: To the left: child {i} is rated higher than the right neighbour, so it needs at least {give[i + 1] + 1}. It has {give[i]}.
    return sum(give)

# view: bars(ratings, i=i), row(give, hot=i)
# demo: candy([1, 3, 4, 2, 1, 2])
# test: candy([1, 0, 2]) == 5
# test: candy([1, 2, 2]) == 4
# test: candy([1, 3, 4, 5, 2]) == 11
# test: candy([5]) == 1

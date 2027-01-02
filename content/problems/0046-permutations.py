"""
46. Permutations
level: medium
pattern: Backtracking
tags: array, recursion
lessons: dfs-graph, bitmask-dp
task: Return all orders in which a list of different numbers can be arranged.
idea: Fill the places one after the other. In each place try every number that is not used yet, explore everything that follows, and then free it again.
eli5: Three friends queue for a photo in every possible order. Decide who stands first, then who of the rest stands second, and so on.
time: O(n · n!)
space: O(n) besides the answer
brute: Try every list of n numbers and drop those with repeats. | O(nⁿ) | O(n)
spot: "All orders", "all arrangements" | Each item is used exactly once
trap: Save a copy of the current order | Free the number again after coming back
hint: How many choices do you have for the first place? And the second? | What has to be undone when you return from a deeper level?
"""
def permute(nums):
    out, order = [], []
    def place():
        if len(order) == len(nums):  #_ len(order) == len(nums)
            out.append(order[:])  #: All places are filled. Save {order}.
            return
        for x in nums:
            if x in order:  #_ x in order
                continue
            order.append(x)  #: Put {x} in place {len(order)}.
            place()
            order.pop()  #_ order.pop()
    place()
    return out

# view: row(nums, done=[i for i, v in enumerate(nums) if v in order]), row(order), row(out)
# demo: permute([1, 2, 3])
# test: sorted(permute([1, 2, 3])) == [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
# test: permute([1]) == [[1]]
# test: len(permute([1, 2, 3, 4])) == 24

"""
84. Largest Rectangle in Histogram
level: hard
pattern: Stack
tags: array, monotonic-stack
lessons: monotonic-stack, next-greater-element
name: Monotonic stack
task: The numbers are the heights of bars of width 1 standing side by side. Find the area of the largest rectangle that fits inside them.
idea: A rectangle as high as a bar reaches until a lower bar stops it on each side. A stack of rising bars tells you both borders at the moment a lower bar arrives.
eli5: Each bar stretches its arms left and right until it bumps into somebody shorter. When a shorter bar arrives, all taller ones know their reach has ended.
time: O(n)
space: O(n)
brute: For every bar, walk left and right until a lower one. | O(n²) | O(1)
spot: Each element reaches to the next smaller one on both sides | Rectangles, spans or sums of minimums
trap: After popping, the left border is the new top of the stack, not the popped bar | Add a bar of height 0 at the end so that everything gets popped
hint: If a rectangle is exactly as high as bar i, how far does it reach? | When a lower bar arrives, for which bars do you now know the right border?
"""
def largest_rectangle(heights):
    tall = heights + [0]  #: Add a bar of height 0 at the end. It will close everything that is still open.
    stack, best = [], 0
    for i, h in enumerate(tall):
        while stack and tall[stack[-1]] > h:  #_ tall[stack[-1]] > h
            j = stack.pop()
            left = stack[-1] + 1 if stack else 0  #_ stack[-1] + 1
            area = tall[j] * (i - left)  #_ i - left
            best = max(best, area)  #: Height {tall[j]} ends before bar {i} and began at bar {left}: {tall[j]} × {i - left} = {area}. Best: {best}.
        stack.append(i)  #: Bar {i} of height {h} is open now.
        left = j = None
    return best

# view: bars(tall, i=i, seen=stack, done=range(left, i) if left is not None and j is not None else None, goal=tall[j] if j is not None else None), row([tall[k] for k in stack], label='open bars'), show(best=best)
# demo: largest_rectangle([2, 1, 5, 6, 2, 3])
# test: largest_rectangle([2, 1, 5, 6, 2, 3]) == 10
# test: largest_rectangle([2, 4]) == 4
# test: largest_rectangle([1, 1, 1, 1]) == 4
# test: largest_rectangle([0]) == 0

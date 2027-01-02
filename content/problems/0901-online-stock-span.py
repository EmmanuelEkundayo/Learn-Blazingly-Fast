"""
901. Online Stock Span
level: medium
pattern: Stack
tags: monotonic-stack, design
lessons: monotonic-stack, next-greater-element
name: Stack of higher prices
task: Prices arrive one per day. For each, return for how many days in a row, including today, the price has been at most as high as today's.
idea: A lower price from before today never matters again, because today covers it. So remove it from the stack and take over its days.
eli5: People stand in a line and look back. A tall person hides all shorter ones behind them, so the next one only has to look at the tall one.
time: O(1) per price on average
space: O(n)
brute: Walk back day by day until a higher price comes. | O(n) per price | O(n)
spot: How far back until something larger? | Values arrive one at a time
trap: Equal prices count too | Store the number of days together with the price
hint: If today is higher than yesterday, will anyone ever ask for yesterday again? | What do you have to remember about the days you remove?
"""
class StockSpanner:
    def __init__(self):
        self.stack = []

    def next(self, price):
        span = 1  #: {price} arrives. It covers at least its own day.
        while self.stack and self.stack[-1][0] <= price:  #_ self.stack[-1][0] <= price
            span += self.stack.pop()[1]  #_ self.stack.pop()[1] #: The price on top is not higher. Remove it and take over its days: {span} in total.
        self.stack.append((price, span))  #_ (price, span)
        return span

# view: row([f'{p}: {s}' for p, s in self.stack], label='price: days', top=len(self.stack) - 1), bars(list(trail((price, len(trail())), price if span == 1 and (not trail() or list(trail())[-1][0] != price) else None).values()), label='prices', hot=len(trail()) - 1), show(price=price, span=span)
# demo: s = StockSpanner()
# demo: [s.next(p) for p in [100, 80, 60, 70, 65, 75, 85]]
# test: s = StockSpanner(); [s.next(p) for p in [100, 80, 60, 70, 60, 75, 85]] == [1, 1, 1, 2, 1, 4, 6]
# test: s = StockSpanner(); [s.next(p) for p in [31, 41, 48, 59, 79]] == [1, 2, 3, 4, 5]
# test: s = StockSpanner(); [s.next(p) for p in [5, 5, 5]] == [1, 2, 3]

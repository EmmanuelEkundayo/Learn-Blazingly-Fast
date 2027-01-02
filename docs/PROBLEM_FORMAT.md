# 🧩 Problem Format

How to add a LeetCode problem or a system design. You write **one Python file**; a script runs it, checks it and builds the page from it: pictures, explanation, exercise, zine and search entry.

| | LeetCode | System design |
| :--- | :--- | :--- |
| You write | `content/problems/0001-two-sum.py` | `content/designs/url-shortener.py` |
| The script writes | `src/data/problems/leetcode/two-sum.json` | `src/data/problems/system-design/url-shortener.json` |

```bash
npm run problems                          # check and build everything
npm run problems -- two-sum               # the same, and print that problem's captions
npm run problems -- two-sum --frames      # … and its pictures as JSON
npm run problems -- --check               # only tell whether the generated files are up to date
```

It needs Python 3.12 or later and nothing else. Never edit the JSON files or `catalog.json` by hand. Commit them together with your source file.

**Use your own words.** Problem statements on LeetCode are copyrighted. Describe the task yourself in one to three sentences; the page links to the original.

---

## LeetCode problems

```python
"""
1. Two Sum
level: easy
pattern: Arrays & Hashing
tags: hash-map
lessons: hash-table-internals, two-pointers
task: You get a list of numbers and a target. Return the positions of the two different numbers that add up to the target.
idea: For each number x, the partner you need is already decided: target - x. …
eli5: You are at a party holding puzzle piece 7 and you need pieces that make 9. …
time: O(n)
space: O(n)
brute: Try every pair of numbers. | O(n²) | O(1)
spot: You need a pair that satisfies a + b = target | "Have I seen X before?" comes up inside a loop
trap: Look for the partner before you store the current number | The answer is positions, not values
hint: If you hold 7 and the target is 9, which number are you looking for? | Which structure finds a value instantly?
"""
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x  #_ target - x #: We hold {x} at position {i}. Its partner must be {need}.
        if need in seen:
            return [seen[need], i]  #: {need} is in seen. The pair is found.
        seen[x] = i  #_ seen[x] #: {need} has not come by yet. Remember that {x} is at position {i}.

# view: row(nums, i=i), bag(seen, hot=need), show(target=target, need=need)
# demo: two_sum([11, 4, 2, 15, 7], 9)
# test: two_sum([2, 7, 11, 15], 9) == [0, 1]
# test: two_sum([3, 3], 6) == [0, 1]
# test: two_sum([-1, -2, -3], -5) == [1, 2]
```

### Header

The file is called `<four digits>-<slug>.py` and the first line is LeetCode's number and name. ` | ` separates the items of a list.

| Field | What it is |
| :--- | :--- |
| `level` | `easy`, `medium` or `hard` |
| `pattern` | One of the groups in `src/data/problems/groups.js` |
| `lessons` | Slugs of concepts that explain the technique |
| `task`, `idea`, `eli5` | The problem, the insight, and an everyday picture of it |
| `time`, `space` | What the solution costs, with a few words if the letters need them |
| `brute` | The obvious solution: `idea \| time \| space` |
| `spot`, `trap`, `hint` | Signs that this pattern fits · typical mistakes · at least two hints, gentlest first |
| `tags` *(optional)* | More words to search for |
| `name` *(optional)* | What the solution is called, if it isn't just the pattern |
| `slug` *(optional)* | LeetCode's slug, if it isn't the title in small letters |
| `premium: yes` *(optional)* | The problem needs a LeetCode subscription |
| `prompt` *(optional)* | The exercise's instructions, if "fill in the blanks" isn't enough |

### Marks in the code

| Mark | Meaning |
| :--- | :--- |
| `#: caption` | After this line has run, draw a picture with this caption. `{…}` is Python, as in an f-string. On a line of its own, it draws at that point. |
| `#_ part` | This part of the line becomes a blank in the exercise. Combine them as `#_ part #: caption`. |

Aim for 5 to 20 pictures (4 to 45 are allowed). Captions have up to 190 characters. Say **why** a step happens, not only what changes.

### Directives

| Line | Meaning |
| :--- | :--- |
| `# view:` | The parts of the picture, separated by commas |
| `# demo:` | The call that the page shows. Learners can edit it and watch their own input. |
| `# test:` | An expression that must be `True`; at least three. They also grade the exercise. |
| `# setup:` | Code that runs first and is part of the problem, such as a class it provides |
| `# draw:` | Helper functions for the view only |

Available everywhere, as on LeetCode: `ListNode` and `TreeNode`, plus `linked([1, 2, 3])`, `linked([1, 2], loop=0)`, `values(node)`, `tree([3, 9, 20, None, None, 15, 7])`, `levels(root)` and `find(root, value)`.

### View parts

Highlights are `hot` (amber: now), `seen` (blue: looked at), `done` (green: settled), `bad` (red) and `dim`. Each takes one position or several. A part whose variables don't exist yet is left out. Without a `label`, rows and bags are labelled with their variable.

| Part | Shows |
| :--- | :--- |
| `row(nums, i=i, seen=range(a, b))` | A list. Any other name is a pointer under that position. |
| `bag(seen, hot=key)` | A dictionary, set, stack or queue |
| `bits(x, n=8)` | A number in binary; positions count from the right |
| `bars(height, left=l, goal=h)` | A list as bars, with an optional line at `goal` |
| `grid(dp, rows=…, cols=…, hot=(r, c), via=[…])` | A table. `via` marks the cells that the hot one is computed from and draws arrows from them. |
| `tree(root, caps={…}, on={…}, still=False)` | A binary tree; highlights are nodes. `caps` are texts under nodes, `on` texts on them. `still=True` keeps every node in place while links are rewired. |
| `chain(cur=cur, prev=prev)` | All linked-list nodes, with pointers |
| `net(nodes, edges, directed=, pos=, layers=)` | A graph, from edges or an adjacency dictionary |
| `trie(root)`, `heap(h, key=…)` | A prefix tree · a `heapq` list as a tree |
| `spans(intervals, out=merged, at=time)` | Intervals on a time line |
| `points(pts, lines=[(0, 1)])` | Points on a plane; lines join positions in `pts` |
| `splits(made)` | A recursion that cuts a list: `{(low, high): mid}` |
| `show(best=best)` | Single values |

Three helpers work inside a view: `top` is the root of the first tree, `nodes(root)` lists all its nodes, and `trail(key, value)` remembers a value from step to step. `tree(top, caps=trail(node, depth))` keeps every depth that was found so far.

---

## System designs

The header holds the whole answer, in the order you would give it in an interview. Below it comes one small piece of the system as real Python, marked with `#_` and `# test:` like above. [`content/designs/rate-limiter.py`](../content/designs/rate-limiter.py) is a good one to copy.

| Field | Form | At least |
| :--- | :--- | ---: |
| `level`, `group`, `tags`, `lessons`, `related` | `related` are slugs of other designs | |
| `task`, `idea`, `eli5`, `time`, `space` | `time` and `space` are the numbers that matter most, such as `Under 200 ms to open the feed` | |
| `must`, `should` | What it does · how well it does it, separated by ` \| ` | 3 each |
| `math` | `label \| calculation \| result` | 3 |
| `api` | `call \| what it does` | 1 |
| `store` | `name \| fields \| why there` | 1 |
| `deep` | `title \| text` | 4 |
| `choice` | `decision \| what you pick \| instead of \| why` | 3 |
| `ask` | `follow-up question \| answer` | 3 |
| `spot`, `trap`, `hint` | As above | 3, 3, 2 |
| `prompt` | What the code exercise asks for | |
| `node` | `icon:Label\|second line@column,row` | 4 |
| `zone` *(optional)* | `Label@x0,y0,x1,y1` | |
| `step` | `moves :: caption` | 5 |

Fields from `math` to `ask`, and `node`, `zone` and `step`, are repeated: one line each.

**Estimates are calculated again**, so `math` must add up (within 10 %). It understands `× ÷ ^ + -`, the units `k M B T KB MB GB TB PB EB %`, and ignores words: `1 M checks/s ÷ 100 k checks/s per node | 10`.

**The diagram** uses the `net` notation of [CONCEPT_SCHEMA.md](CONCEPT_SCHEMA.md#visualization), with nodes numbered from 0:

| Move | Meaning |
| :--- | :--- |
| `0>1` `1~0` `1!2` | A request, a reply, and something that is blocked |
| `0>1=save_link` | The same with a label; `_` is a space |
| `*3` `+4` `-5` `?6` `#7` | Node 3 is busy, 4 fine, 5 broken, 6 uncertain, 7 not involved |
| `2=3_left` | A badge on node 2 |

Icons are the names in `src/utils/scenes/icons.js`. Rows and columns start at 0 and may be fractions. Phones show the diagram turned on its side, so keep labels short and leave a row between nodes that talk to each other.

---

## Before you commit

1. `npm run problems` runs every test, draws every step, and names the file and the reason if something is off.
2. `npx vitest run src/data/problems` draws every picture on wide and narrow screens, and fails if labels in a design cover each other or an arrow runs through a box.
3. Look at the page (`/problem/<slug>`) and its zine at 375 px and on a wide screen.

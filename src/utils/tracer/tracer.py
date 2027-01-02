"""
Runs a problem's solution on a small input and draws what its variables hold, one picture per step.

The same file is used twice: scripts/build_problems.py runs it to build and check every problem, and the
problem page runs it in the browser (Pyodide) when a learner tries their own input.

A solution says what to show with comments (the full notation is in docs/PROBLEM_FORMAT.md):

    need = target - x  #_ target - x #: We hold {x}, so we need {need}.
                       |             |
                       |             take a picture here, with this caption
                       this part becomes a blank in the exercise

    # view: row(nums, i=i), bag(seen), show(need=need)      (`top` is the root of the demo's first tree)
    # demo: two_sum([2, 7, 11, 15], 9)
    # test: two_sum([3, 3], 6) == [0, 1]

The pictures are "frames", the format src/utils/scenes/frames.js draws.
"""
import ast
import builtins
import json
import math
import re
import sys

MAX_STEPS = 300

# What LeetCode gives you for free. Also pasted in front of an exercise's tests when they need it.
HELPERS = '''
class ListNode:
    made, rows = [], []
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next
        ListNode.made.append(self)

def linked(vals, loop=None):
    """[1, 2, 3] -> 1 -> 2 -> 3. With loop=1 the last node points back at index 1."""
    nodes = [ListNode(v) for v in vals]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if loop is not None:
        nodes[-1].next = nodes[loop]
    ListNode.rows.append(nodes)
    return nodes[0] if nodes else None

def values(node, limit=60):
    """1 -> 2 -> 3 back to [1, 2, 3]"""
    out = []
    while node and len(out) < limit:
        out.append(node.val)
        node = node.next
    return out

class TreeNode:
    first = None
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def tree(vals):
    """Level by level, None for a missing child: [3, 9, 20, None, None, 15, 7]"""
    if not vals:
        return None
    root = TreeNode(vals[0])
    queue, i = [root], 1
    while queue and i < len(vals):
        node = queue.pop(0)
        for side in ('left', 'right'):
            if i < len(vals) and vals[i] is not None:
                setattr(node, side, TreeNode(vals[i]))
                queue.append(getattr(node, side))
            i += 1
    TreeNode.first = TreeNode.first or root
    return root

def levels(root):
    """A tree back to the list that tree() takes."""
    out, queue = [], [root]
    while queue:
        node = queue.pop(0)
        out.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out

def find(root, val):
    """The node of a tree that holds val."""
    if not root or root.val == val:
        return root
    return find(root.left, val) or find(root.right, val)
'''


class ProblemError(Exception):
    """Something is wrong with a problem file, in words its author can act on."""


# ─── reading a problem file ─────────────────────────────────────────────────────────────────────────

MARK = re.compile(r'\s*#([_:])\s')
DIRECTIVE = re.compile(r'^# (view|demo|test|setup|draw): ?(.*)$')
LEAVES = re.compile(r'^(return|break|continue|raise|yield)\b')
ONE_LINER = re.compile(r'^(if|elif|else|for|while|with|try|except|finally)\b.*:\s*[^\s#]')


def parse(text):
    """{ code, notes: [(line, indent, text, alone)], blanks: [(line, text)], view, demo, tests, setup, draw }"""
    code, notes, blanks, found = [], [], [], {'view': [], 'demo': [], 'test': [], 'setup': [], 'draw': []}
    for raw in text.strip('\n').split('\n'):
        directive = DIRECTIVE.match(raw)
        if directive:
            found[directive[1]].append(directive[2])
            continue
        mark = MARK.search(raw)
        line = raw[:mark.start()] if mark else raw
        blank = note = None
        if mark:
            rest = raw[mark.end():]
            if mark[1] == '_':
                blank, _, note = rest.partition(' #: ')
                blank, note = blank.strip(), note.strip() or None
            else:
                note = rest.strip()
        if line.strip():
            code.append(line.rstrip())
        elif not mark:
            code.append('')
        if blank:
            if blank not in line:
                raise ProblemError(f'The blank "{blank}" is not part of its line: {line.strip()}')
            blanks.append((len(code) - 1, blank))
        if note:
            alone = not line.strip()
            notes.append((len(code) - 1, len(line) - len(line.lstrip()) if not alone else len(raw) - len(raw.lstrip()), note, alone))
    while code and not code[-1]:
        code.pop()
    while code and not code[0]:  # keep line numbers in step with what is shown
        code.pop(0)
        notes = [(n - 1, *rest) for n, *rest in notes]
        blanks = [(n - 1, b) for n, b in blanks]
    return {
        'code': code, 'notes': notes, 'blanks': blanks,
        'view': ', '.join(v.rstrip(', ') for v in found['view']),
        'demo': '\n'.join(found['demo']), 'tests': found['test'], 'setup': '\n'.join(found['setup']), 'draw': '\n'.join(found['draw']),
    }


def instrument(spec):
    """The solution with a call to _snap() at every caption."""
    before, after = {}, {}
    for n, (line, indent, note, alone) in enumerate(spec['notes']):
        code = '' if alone else spec['code'][line].strip()
        call = f'_snap({n})'
        if alone:
            after.setdefault(line, []).append(' ' * indent + call)
        elif ONE_LINER.match(code):
            raise ProblemError(f'Put the body of "{code}" on its own line to caption it')
        elif code.endswith(':'):
            body = next((x for x in spec['code'][line + 1:] if x.strip()), None)
            after.setdefault(line, []).append(' ' * (len(body) - len(body.lstrip())) + call)
        elif LEAVES.match(code):
            before.setdefault(line, []).append(' ' * indent + call)
        else:
            after.setdefault(line, []).append(' ' * indent + call)
    out = []
    for i, line in enumerate(spec['code']):
        out += [*before.get(i, []), line, *after.get(i, [])]
    return '\n'.join(out)


def run_code(source, env, name):
    """Runs every statement; the value of the last one if it is an expression."""
    body = ast.parse(source, name)
    last = body.body.pop() if body.body and isinstance(body.body[-1], ast.Expr) else None
    exec(compile(body, name, 'exec'), env)
    return eval(compile(ast.Expression(last.value), name, 'eval'), env) if last else None


# ─── values as text ─────────────────────────────────────────────────────────────────────────────────

def fmt(v):
    if v is None:
        return ''
    if v is True or v is False:
        return 'T' if v else 'F'
    if isinstance(v, float):
        return '∞' if v == math.inf else '-∞' if v == -math.inf else f'{v:g}' if abs(v) < 1e6 else f'{v:.2e}'
    if isinstance(v, str):
        return v if v.strip() or not v else '␣' * len(v)
    if isinstance(v, (list, tuple, set, frozenset)) or type(v).__name__ == 'deque':
        ends = '()' if isinstance(v, tuple) else '{}' if isinstance(v, (set, frozenset)) else '[]'
        return ends[0] + ', '.join(fmt(x) if x is not None else '-' for x in v) + ends[1]
    if isinstance(v, dict):
        return '{' + ', '.join(f'{fmt(k)}: {fmt(x)}' for k, x in v.items()) + '}'
    return fmt(getattr(v, 'val', '')) if hasattr(v, 'val') else str(v)


def plain(v):
    """A result as the learner would type it."""
    kind = type(v).__name__
    if kind == 'ListNode':
        out = []
        while v and len(out) < 30:
            out.append(v.val)
            v = v.next
        return ' → '.join(map(str, out))
    if kind == 'TreeNode':
        out, queue = [], [v]
        while queue:
            node = queue.pop(0)
            out.append(node.val if node else None)
            queue += [node.left, node.right] if node else []
        while out and out[-1] is None:
            out.pop()
        return repr(out)
    return repr(v)


# ─── picture parts: the functions a view can call ───────────────────────────────────────────────────

def many(x):
    """One index, node or cell, or a collection of them, as a list. None is nothing."""
    if x is None or isinstance(x, bool):
        return []
    return list(x) if isinstance(x, (list, set, frozenset, range, dict)) or type(x).__name__ in ('deque', 'defaultdict', 'Counter', 'dict_keys', 'dict_values', 'generator', 'filter', 'map') else [x]


CLASSES = (('dim', 'm'), ('done', 'd'), ('seen', 's'), ('hot', 'a'), ('bad', 'x'))


def paint(marks, key=lambda x: x):
    """{ position: class }, later classes winning."""
    return {key(x): cls for name, cls in CLASSES for x in many(marks.get(name)) if x is not None}


class Picture:
    """Collects the parts of one step. Kept between steps so nodes keep their identity."""

    def __init__(self, env):
        self.env, self.ids, self.keep, self.trails, self.still = env, {}, [], {}, None

    def id(self, node):
        if id(node) not in self.ids:
            self.keep.append(node)  # so Python never reuses the address
            self.ids[id(node)] = f'n{len(self.ids)}'
        return self.ids[id(node)]

    def trail(self, key=None, value=True, name=''):
        """Remembers a value per node, index or cell over all steps: caps=trail(root, depth), done=trail(root, depth)."""
        kept = self.trails.setdefault(name, {})
        if key is not None and value is not None:
            kept[key] = value
        return dict(kept)

    @staticmethod
    def nodes(root):
        """All nodes of a binary tree."""
        out, todo = [], [root]
        while todo:
            node = todo.pop()
            if node:
                out.append(node)
                todo += [node.left, node.right]
        return out

    # lists, strings, queues and stacks
    def row(self, seq=None, label='', hot=None, seen=None, done=None, bad=None, dim=None, **ptr):
        if seq is None:
            return 'rows', {'label': label, 'cells': [''], 'hl': {'0': 'm'}}
        cells = [fmt(x) if x is not None else '-' for x in seq]
        names = {}
        for name, i in ptr.items():
            for j in many(i):
                if isinstance(j, int) and 0 <= j < len(cells):
                    names.setdefault(j, []).append(name)
        hl = {j: 'a' for j in names}
        hl.update({j: c for j, c in paint(dict(hot=hot, seen=seen, done=done, bad=bad, dim=dim)).items() if isinstance(j, int) and 0 <= j < len(cells)})
        if not cells:
            cells, hl = ['empty'], {0: 'm'}
        part = {'label': label, 'cells': cells}
        if hl:
            part['hl'] = {str(k): v for k, v in hl.items()}
        if names:
            part['ptr'] = {str(k): ','.join(v) for k, v in names.items()}
        return 'rows', part

    # dictionaries and sets; highlights name keys
    def bag(self, d=None, label='', **marks):
        if d is None:
            return self.row(None, label)
        if isinstance(d, dict):
            keys = list(d)
            cells = [f'{fmt(k)}: {fmt(d[k])}' for k in keys]
        else:
            keys = list(d)
            try:
                keys.sort()
            except TypeError:
                pass
            cells = [fmt(k) for k in keys]
        at = {k: [i for i, key in enumerate(keys) if key in many(v) or key == v] for k, v in marks.items()}
        return self.row(cells, label, **at)

    def bits(self, x=None, n=8, label='', **marks):
        """A whole number in binary. Highlights count from the right, like bit positions do."""
        if x is None:
            return self.row(None, label)
        cells = list(format(x & ((1 << n) - 1), f'0{n}b'))
        return self.row(cells, label, **{k: [n - 1 - i for i in many(v)] for k, v in marks.items()})

    def bars(self, vals=None, label='', hot=None, seen=None, done=None, bad=None, dim=None, goal=None, **ptr):
        if vals is None:
            return None
        names = {}
        for name, i in ptr.items():
            if isinstance(i, int) and 0 <= i < len(vals):
                names.setdefault(i, []).append(name)
        hl = {j: 'a' for j in names}
        hl.update(paint(dict(hot=hot, seen=seen, done=done, bad=bad, dim=dim)))
        part = {'vals': list(vals), 'hl': {str(k): hl.get(k, 'm') for k in range(len(vals))}}
        if ptr:
            part['ptr'] = {str(k): ','.join(v) for k, v in names.items()}
        if goal is not None:
            part['goal'] = {'v': goal, 'label': f'{fmt(goal)}'}
        return 'bars', part

    # 2D lists; highlights name (row, column). via: the cells the hot one is computed from, drawn with arrows
    def grid(self, g=None, cols=None, rows=None, label='', corner='', via=None, **marks):
        if g is None:
            return None
        marks['seen'] = [*many(marks.get('seen')), *many(via)]
        data = [[fmt(v) for v in r] for r in g]
        hl = paint(marks, lambda rc: f'{rc[0]},{rc[1]}')
        wide = max(map(len, data), default=0)
        ok = {f'{r},{c}' for r in range(len(data)) for c in range(len(data[r]))}
        return 'table', {
            'cols': [fmt(c) for c in (cols if cols is not None else range(wide))], 'rows': [fmt(r) for r in (rows if rows is not None else range(len(data)))],
            'data': data, 'hl': {k: v for k, v in hl.items() if k in ok}, 'corner': corner or label, **({} if via else {'arrows': False}),
        }

    def _graph(self, spots, edges, marks, caps, on, directed, labels=None, key=lambda x: x):
        cls, on = paint(marks, key), on or {}
        nodes = [{'id': str(i), 'x': round(x, 1), 'y': round(y, 1), 'label': label, **({'cls': cls[i]} if i in cls else {}), **({'cap': fmt(caps[i])} if i in caps else {})} for i, (x, y, label) in spots.items()]
        out = []
        for u, v, *extra in edges:
            e = {'u': str(u), 'v': str(v), **(extra[0] if extra else {})}
            c = on.get((u, v)) or (None if directed else on.get((v, u)))
            if c:
                e['cls'] = c
            out.append(e)
        return 'graph', {'directed': directed, 'nodes': nodes, 'edges': out}

    def tree(self, root=None, caps=None, on=None, label='', still=False, **marks):
        """A binary tree of TreeNodes. Highlights, caps and on name nodes. With still=True every node stays where it
        was at first and arrows show where its links point now, for problems that rewire a tree."""
        order, deepest = [], 0
        stack = [(root, 0, False)] if root else []
        while stack:  # in order, so a left child is always drawn left of its parent
            node, d, expanded = stack.pop()
            if expanded:
                order.append((node, d))
                deepest = max(deepest, d)
                continue
            if node.right:
                stack.append((node.right, d + 1, False))
            stack.append((node, d, True))
            if node.left:
                stack.append((node.left, d + 1, False))
        n = len(order)
        side = 10 if n > 9 else 16
        spots = {self.id(x): (50 if n == 1 else side + i / (n - 1) * (100 - 2 * side), 8 if not deepest else 7 + d / deepest * 44, fmt(x.val)) for i, (x, d) in enumerate(order)}
        drawn = [x for x, _ in order]
        if still:
            self.still = self.still or (spots, drawn)
            spots, drawn = self.still
        edges = [(self.id(x), self.id(c)) for x in drawn for c in (x.left, x.right) if c and self.id(c) in spots]
        edges += [(self.id(x), self.id(x.next), {'cls': 's'}) for x in drawn if getattr(x, 'next', None)]
        caps = {self.id(k): v for k, v in (caps or {}).items() if k is not None}
        on = {(self.id(a), self.id(b)): c for (a, b), c in (on or {}).items() if a and b}
        return self._graph(spots, edges, marks, caps, on, still, key=self.id)

    def splits(self, made=None, names=(), **marks):
        """A recursion that cuts a list at mid, as a tree: made is {(low, high): mid}, highlights name mids."""
        if not made:
            return None
        ranges = sorted(made, key=lambda r: r[0] - r[1])  # the widest one is the root
        depth, edges = {}, []
        for r in ranges:
            up = max((p for p in depth if p[0] <= r[0] and r[1] <= p[1]), key=depth.get, default=None)
            depth[r] = 0 if up is None else depth[up] + 1
            if up is not None:
                edges.append((made[up], made[r]))
        low, high = ranges[0]
        spots = {made[r]: (10 + 80 * (made[r] - low) / max(1, high - low), 8 + 14 * depth[r], fmt(names[made[r]])) for r in ranges}
        return self._graph(spots, edges, marks, {}, None, False)

    def chain(self, hot=None, seen=None, done=None, bad=None, dim=None, label='', **ptr):
        """Every linked list node made so far, with names under the nodes that variables point at."""
        made, rows = self.env['ListNode'].made, [r for r in self.env['ListNode'].rows if r]
        placed = {id(x) for r in rows for x in r}
        extra = [x for x in made if id(x) not in placed]
        rows = [list(r) for r in rows]
        if len(extra) == 1 and rows:
            rows[0].insert(0, extra[0])  # a dummy head
        elif extra:
            rows.append(extra)
        wide, spots, where = max(map(len, rows), default=1), {}, {}
        for r, nodes in enumerate(rows):
            for c, x in enumerate(nodes):
                where[id(x)] = (r, c)
                spots[self.id(x)] = (7 + c * min(17, 86 / max(1, wide - 1)), 30 if len(rows) == 1 else 12 + r * 36 / (len(rows) - 1), fmt(x.val))
        if wide < 6:  # centre a short list
            shift = (100 - (14 + (wide - 1) * min(17, 86 / max(1, wide - 1)))) / 2
            spots = {k: (x + shift, y, v) for k, (x, y, v) in spots.items()}
        edges = []
        for nodes in rows:
            for x in nodes:
                for other, style in ((x.next, {}), (getattr(x, 'random', None), {'cls': 's', 'bend': 16})):
                    if other is None or id(other) not in where:
                        continue
                    (r1, c1), (r2, c2) = where[id(x)], where[id(other)]
                    far = {'bend': 9 + 4 * abs(c2 - c1)} if r1 == r2 and abs(c2 - c1) > 1 and not style else {}
                    edges.append((self.id(x), self.id(other), {**far, **style}))
        names = {}
        for name, node in ptr.items():
            if node is not None and not isinstance(node, (int, str)):
                names.setdefault(self.id(node), []).append(name)
        caps = {k: ','.join(v) for k, v in names.items()}
        marks = dict(hot=hot, seen=many(seen) + [n for n in ptr.values() if n is not None and id(n) in where], done=done, bad=bad, dim=dim)
        return self._graph(spots, edges, marks, caps, None, True, key=self.id)

    def net(self, nodes=None, edges=(), caps=None, on=None, directed=False, pos=None, label='', layers=False, **marks):
        """A graph. nodes: how many, or their names. edges: pairs (with an optional weight), or an adjacency dict."""
        if nodes is None:
            return None
        nodes = list(range(nodes)) if isinstance(nodes, int) else list(nodes)
        if isinstance(edges, dict):
            edges = [(u, *v) if isinstance(v, tuple) else (u, v) for u in edges for v in edges[u]]
        unique, known = [], set()
        for u, v, *w in edges:
            if (u, v) in known or (not directed and (v, u) in known):
                continue
            known.add((u, v))
            unique.append((u, v, {'w': fmt(w[0])} if w else {}))
        spots = pos or (self._layers(nodes, unique) if layers else self._circle(nodes))
        spots = {n: (*spots[n][:2], fmt(n)) for n in nodes}
        on = on if isinstance(on, dict) or on is None else {tuple(e[:2]): 'a' for e in ([on] if isinstance(on, tuple) else on) if e}
        return self._graph(spots, unique, marks, caps or {}, on, directed)

    @staticmethod
    def _circle(nodes):
        n = len(nodes)
        return {x: (50 + 37 * math.sin(2 * math.pi * i / n), 29 - 21 * math.cos(2 * math.pi * i / n)) for i, x in enumerate(nodes)}

    @staticmethod
    def _layers(nodes, edges):
        """Left to right, each node after everything that points at it."""
        depth = {n: 0 for n in nodes}
        for _ in nodes:
            for u, v, *_ in edges:
                if depth[v] < depth[u] + 1 <= len(nodes):
                    depth[v] = depth[u] + 1
        cols = {}
        for n in nodes:
            cols.setdefault(min(depth[n], len(nodes) - 1), []).append(n)
        order = sorted(cols)
        return {n: (12 + 76 * c / max(1, len(order) - 1), 30 if len(cols[d]) == 1 else 8 + 44 * i / (len(cols[d]) - 1)) for c, d in enumerate(order) for i, n in enumerate(cols[d])}

    def trie(self, root=None, caps=None, label='', **marks):
        """A prefix tree of objects with .children, or of nested dicts. A node that ends a word is green."""
        if root is None:
            return None
        ends, spots, edges, leaf = [], {}, [], [0]
        kids = lambda n: [(k, c) for k, c in (n.children if hasattr(n, 'children') else n).items() if hasattr(c, 'children') or isinstance(c, dict)]
        deep = lambda n: 1 + max((deep(c) for _, c in kids(n)), default=0)
        depth = max(2, deep(root))

        def place(node, char, d):
            xs = [place(c, k, d + 1) for k, c in kids(node)]
            x = (xs[0] + xs[-1]) / 2 if xs else leaf[0]
            leaf[0] += 0 if xs else 1
            if getattr(node, 'end', False) or getattr(node, 'word', None) or (isinstance(node, dict) and any(not isinstance(v, dict) for v in node.values())):
                ends.append(node)
            spots[self.id(node)] = (x, 7 + d / (depth - 1) * 45, char)
            edges.extend((self.id(node), self.id(c)) for _, c in kids(node))
            return x
        place(root, '•', 0)
        wide = max(1, leaf[0] - 1)
        spots = {k: (50 if leaf[0] == 1 else 12 + x / wide * 76, y, c) for k, (x, y, c) in spots.items()}
        marks['done'] = many(marks.get('done')) + ends
        return self._graph(spots, edges, marks, {self.id(k): v for k, v in (caps or {}).items()}, None, False, key=self.id)

    def heap(self, h=None, label='', key=lambda x: x, **marks):
        """A heapq list as the tree it stands for: the children of i are 2i+1 and 2i+2."""
        if h is None:
            return None
        spots = {}
        deepest = max(1, int(math.log2(max(1, len(h)))))
        for i, v in enumerate(h):
            d = int(math.log2(i + 1))
            spots[i] = ((i + 1 - 2 ** d + 0.5) / 2 ** d * 88 + 6, 8 + d / deepest * 40, fmt(key(v)))
        return self._graph(spots, [((i - 1) // 2, i) for i in range(1, len(h))], marks, {}, None, False)

    def spans(self, intervals=None, hot=None, seen=None, done=None, bad=None, dim=None, out=None, at=None, label=''):
        """Intervals as bars on a time line, with the result (out) in green below them."""
        if intervals is None:
            return None
        cls = paint(dict(hot=hot, seen=seen, done=done, bad=bad, dim=dim))
        segs = [{'id': f'i{i}', 'y': i, 'x1': a, 'x2': b, 'c': cls.get(i, 'm'), 'w': 7, 'name': f'{fmt(a)}–{fmt(b)}'} for i, (a, b, *_) in enumerate(intervals)]
        n = len(segs)
        segs += [{'id': f'o{i}', 'y': n + 0.4 + i, 'x1': s[0], 'x2': s[1], 'c': 'd', 'w': 7, 'name': f'{fmt(s[0])}–{fmt(s[1])}'} for i, s in enumerate(out or [])]
        return 'plot', {'segs': segs, 'at': at}

    def points(self, pts=None, lines=(), label='', **marks):
        """Points on a plane. Highlights name indices; lines are pairs of indices."""
        if pts is None:
            return None
        cls = paint(marks)
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        pad = max(max(xs) - min(xs), max(ys) - min(ys), 1) * 0.15
        return 'plot', {
            'x': [min(xs) - pad, max(xs) + pad], 'y': [min(ys) - pad, max(ys) + pad],
            'dots': [{'id': i, 'x': p[0], 'y': p[1], 'c': cls.get(i, 'm'), 'r': 7, 'name': f'{fmt(p[0])},{fmt(p[1])}'} for i, p in enumerate(pts)],
            'segs': [{'id': f'{a}-{b}', 'x1': pts[a][0], 'y1': pts[a][1], 'x2': pts[b][0], 'y2': pts[b][1], 'c': 'd', 'w': 2.5} for a, b in lines],
        }

    def show(self, label='', **named):
        return 'vars', [[k, fmt(v) if fmt(v) else '""'] for k, v in named.items() if v is not None]


PARTS = ('row', 'bag', 'bits', 'bars', 'grid', 'tree', 'chain', 'net', 'trie', 'heap', 'spans', 'points', 'splits', 'show')
VIEW_HELPERS = ('trail', 'nodes')


class Rename(ast.NodeTransformer):
    """grid(grid) in a view: the first is the picture part, the second the solution's variable."""

    def visit_Call(self, call):
        self.generic_visit(call)
        if isinstance(call.func, ast.Name) and call.func.id in (*PARTS, *VIEW_HELPERS):
            call.func.id = '_' + call.func.id
        return call


def compile_view(view):
    """[(code, source, names)] for every part, each labelled with the variable it shows."""
    out = []
    for call in ast.parse(f'({view},)', '<view>', 'eval').body.elts if view else []:
        source = ast.unparse(call)
        if not (isinstance(call, ast.Call) and isinstance(call.func, ast.Name) and call.func.id in PARTS):
            raise ProblemError(f'A view is made of {", ".join(PARTS)}: {source}')
        if not any(k.arg == 'label' for k in call.keywords) and call.args and call.func.id in ('row', 'bag', 'bits'):
            name = ast.unparse(call.args[0]).removeprefix('self.')
            call.keywords.append(ast.keyword('label', ast.Constant(name if re.fullmatch(r'\w+', name) else '')))
        code = compile(ast.fix_missing_locations(ast.Expression(Rename().visit(call))), '<view>', 'eval')
        out.append((code, source, names_in(code)))
    return out


def names_in(code):
    return set(code.co_names) | {n for c in code.co_consts if hasattr(c, 'co_names') for n in names_in(c)}


# ─── running ────────────────────────────────────────────────────────────────────────────────────────

def trace(spec, demo=None):
    """Runs the demo: { frames, lines, result }. lines[i] is the line of code frame i belongs to."""
    env = {'__name__': 'solution'}
    exec(compile(HELPERS, '<helpers>', 'exec'), env)
    pen, parts = Picture(env), compile_view(spec['view'])
    frames, lines, drawn = [], [], set()
    draw = {f'_{name}': getattr(pen, name) for name in (*PARTS, *VIEW_HELPERS)}

    def snap(n):
        if len(frames) >= MAX_STEPS:
            raise ProblemError(f'That input takes more than {MAX_STEPS} steps to draw. Try a smaller one.')
        line, _, note, _ = spec['notes'][n]
        # What the code can see here: this call's variables, then those of the functions around it
        scope, known, f = {}, set(), sys._getframe(1)
        while f:
            if f.f_code.co_filename == '<solution>' and f.f_code not in known and f.f_code.co_name != '<module>':
                known.add(f.f_code)
                scope = {**f.f_locals, **scope}
            f = f.f_back
        quote = "'''" if '"' in note[-1:] else '"""'
        try:
            caption = eval(f'f{quote}{note}{quote}', {**env, **scope})
        except Exception as e:
            raise ProblemError(f'Caption "{note}": {type(e).__name__}: {e}') from e
        frame = {'note': caption}
        for i, (code, source, names) in enumerate(parts):
            space = {**{x: None for x in names if x not in env and not hasattr(builtins, x)}, 'top': env['TreeNode'].first, **env, **scope, **draw}
            try:
                part = eval(code, space)
            except (AttributeError, TypeError, IndexError, KeyError, ValueError):
                part = None  # a variable this part needs isn't there yet
                if 'strict' in spec and not any(space.get(x, 0) is None for x in names):
                    raise
            if not part:
                continue
            drawn.add(i)
            kind, body = part
            if kind == 'rows':
                frame.setdefault('rows', []).append(body)
            elif kind == 'vars':
                frame['vars'] = frame.get('vars', []) + body
            else:
                frame[kind] = body
        if not frames or frame != frames[-1]:
            frames.append(frame)
            lines.append(line)

    env['_snap'] = snap
    exec(compile(spec['setup'] + '\n' + spec['draw'], '<setup>', 'exec'), env)
    exec(compile(instrument(spec), '<solution>', 'exec'), env)
    env['ListNode'].made.clear()
    env['ListNode'].rows.clear()
    result = run_code(demo or spec['demo'], env, '<demo>')
    for i, (_, source, _) in enumerate(parts):
        if 'strict' in spec and i not in drawn:
            raise ProblemError(f'This part of the view never shows anything: {source}')
    finish(frames)
    answer = plain(result)
    if frames and result is not None and len(answer) <= 46:
        frames[-1]['vars'] = [*frames[-1].get('vars', []), ['answer', answer]]
    return {'frames': frames, 'lines': lines, 'result': answer}


def finish(frames):
    """Time lines share one scale for the whole run, and rows that only appear later keep their place."""
    plots = [f['plot'] for f in frames if 'at' in f.get('plot', {})]
    if plots:
        xs = [x for p in plots for s in p['segs'] for x in (s['x1'], s['x2'])] or [0, 1]
        low, high, tall = min(xs), max(xs), max((s['y'] for p in plots for s in p['segs']), default=0)
        pad = max(1, (high - low) * 0.06)
        for p in plots:
            at = p.pop('at')
            p['x'], p['y'] = [low - pad, high + pad], [0, tall + 1.4]
            for s in p['segs']:
                s['y1'] = s['y2'] = round(tall - s.pop('y') + 0.5, 2)
            if at is not None:
                p['segs'].append({'id': 'at', 'x1': at, 'x2': at, 'y1': 0, 'y2': tall + 1.4, 'c': 'a', 'w': 1.5, 'dash': '4 4'})


def check(spec):
    """Runs every test. Returns what went wrong, or nothing."""
    bad = []
    for test in spec['tests']:
        env = {'__name__': 'solution'}
        exec(compile(HELPERS, '<helpers>', 'exec'), env)
        exec(compile(spec['setup'] + '\n' + '\n'.join(spec['code']), '<solution>', 'exec'), env)
        try:
            if run_code(test, env, '<test>') is not True:
                bad.append(f'Not true: {test}')
        except Exception as e:
            bad.append(f'{type(e).__name__}: {e} in {test}')
    return bad


def trace_json(source, demo):
    """For the browser: always returns JSON, with { error } when the learner's input didn't work."""
    try:
        return json.dumps(trace(parse(source), demo))
    except ProblemError as e:
        return json.dumps({'error': str(e)})
    except RecursionError:
        return json.dumps({'error': 'That input never reaches an end (too much recursion).'})
    except Exception as e:
        return json.dumps({'error': f'{type(e).__name__}: {e}'})

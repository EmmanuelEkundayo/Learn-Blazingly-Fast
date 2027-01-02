#!/usr/bin/env python3
"""
Builds the problem pages: LeetCode from content/problems/*.py, system design from content/designs/*.py.

    npm run problems              check and build everything
    npm run problems -- two-sum   the same, and print the captions of one problem (--frames for the pictures too)
    npm run problems -- --check   fail if the generated files are out of date (writes nothing)

For every problem it runs the solution against its tests and the demo through the tracer to get the
step-by-step pictures. For every design it runs the tests of its code and works out its estimates again.
The results go to src/data/problems/<track>/<slug>.json. Both formats are described in
docs/PROBLEM_FORMAT.md. Needs Python 3.12 or later and nothing else.
"""
import json
import re
import sys
from pathlib import Path
from textwrap import shorten

ROOT = Path(__file__).resolve().parent.parent
SOURCE, OUT = ROOT / 'content/problems', ROOT / 'src/data/problems/leetcode'
DESIGNS, DESIGNS_OUT = ROOT / 'content/designs', ROOT / 'src/data/problems/system-design'
CATALOG = ROOT / 'src/data/problems/catalog.json'
sys.path.insert(0, str(ROOT / 'src/utils/tracer'))
sys.dont_write_bytecode = True
import tracer  # noqa: E402

LEVELS = {'easy': 'beginner', 'medium': 'intermediate', 'hard': 'advanced'}
REQUIRED = ('level', 'pattern', 'task', 'idea', 'eli5', 'time', 'space', 'brute', 'spot', 'trap', 'hint', 'lessons')
FIELDS = {*REQUIRED, 'slug', 'premium', 'tags', 'prompt', 'name'}
MIN_STEPS, MAX_STEPS = 4, 45
CAPTION = 190  # characters a reader can take in while the picture plays

# The fields of a design that may be repeated: how often at least, and the names of their parts
LISTS = {
    'math': (3, ('label', 'math', 'result')), 'api': (1, ('call', 'does')), 'store': (1, ('name', 'fields', 'why')),
    'deep': (4, ('title', 'text')), 'choice': (3, ('decision', 'pick', 'over', 'why')), 'ask': (3, ('q', 'a')),
    'node': (4, None), 'step': (5, None),
}
DESIGN_REQUIRED = ('level', 'group', 'task', 'idea', 'eli5', 'time', 'space', 'must', 'should', 'spot', 'trap', 'hint', 'lessons', 'related', 'prompt', *LISTS)
SIZES = {'k': 1e3, 'M': 1e6, 'B': 1e9, 'T': 1e12, 'KB': 1e3, 'MB': 1e6, 'GB': 1e9, 'TB': 1e12, 'PB': 1e15, 'EB': 1e18, '%': 0.01}


def split(text):
    return [x.strip() for x in text.split(' | ') if x.strip()]


def read(path, fields=FIELDS, required=REQUIRED, lists=(), first_line=r'(\d+)\. (.+)'):
    """The header (a docstring of `key: value` lines) and the code below it. Fields in `lists` may be repeated."""
    match = re.match(r'"""\n(.*?)\n"""\n(.*)', path.read_text(encoding='utf-8'), re.S)
    if not match:
        raise tracer.ProblemError('The file must start with a """ header')
    first, *lines = match[1].split('\n')
    title = re.fullmatch(first_line, first)
    if not title:
        raise tracer.ProblemError(f'The first line must be the title, for a problem with its number ("1. Two Sum"): {first}')
    head, key = {'title': title[title.lastindex], **{k: [] for k in lists}}, None
    if title.lastindex > 1:
        head['number'] = int(title[1])
    for line in lines:
        pair = re.match(r'([a-z0-9]+): (.*)', line)
        if pair and not line.startswith(' '):
            key = pair[1]
            if key not in fields or (key in head and key not in lists):
                raise tracer.ProblemError(f'Unknown or repeated field "{key}"')
            if key in lists:
                head[key].append(pair[2].strip())
            else:
                head[key] = pair[2].strip()
        elif key and line.strip():
            if key in lists:
                head[key][-1] += ' ' + line.strip()
            else:
                head[key] += ' ' + line.strip()
    missing = [k for k in required if not head.get(k)]
    if missing:
        raise tracer.ProblemError(f'Missing {", ".join(missing)}')
    return head, match[2]


def exercise(spec, prompt):
    """The solution with its blanks taken out, graded by the same tests."""
    starter = list(spec['code'])
    for line, text in spec['blanks']:
        starter[line] = starter[line][::-1].replace(text[::-1], '_' * max(6, min(len(text), 14)), 1)[::-1]  # the last one on the line
    tests = []
    for test in spec['tests']:
        *setup, claim = [s.strip() for s in test.split('; ')]
        tests += [*setup, f'assert {claim}, {json.dumps("Expected " + claim, ensure_ascii=False)}']
    used = ' '.join([*spec['code'], *spec['tests'], spec['setup']])
    parts = [tracer.HELPERS.strip()] if re.search(r'\b(ListNode|TreeNode|linked|tree|levels|values|find)\b', used) else []
    n = len(spec['blanks'])
    return {
        'type': 'fill-in-the-blank',
        'prompt': prompt or f'Fill in the blank{"s" if n > 1 else ""} so every test passes.',
        'starter_code': '\n'.join(starter), 'solution': '\n'.join(b for _, b in spec['blanks']),
        'test_code': '\n'.join([*parts, *([spec['setup']] if spec['setup'] else []), *tests, 'print("PASS")']),
    }


def graded(spec, blanks=1):
    """Fails unless there is enough to practise and every test passes."""
    for name, least in (('tests', 3), ('blanks', blanks)):
        if len(spec[name]) < least:
            raise tracer.ProblemError(f'Needs at least {least} {name}')
    failed = tracer.check(spec)
    if failed:
        raise tracer.ProblemError('\n  '.join(failed))


def build(path):
    head, body = read(path)
    spec = {**tracer.parse(body), 'strict': True}
    slug = head.get('slug') or re.sub(r'[^a-z0-9]+', '-', head['title'].lower().replace("'", '')).strip('-')
    if path.stem != f'{head["number"]:04d}-{slug}':
        raise tracer.ProblemError(f'The file should be called {head["number"]:04d}-{slug}.py')
    if head['level'] not in LEVELS:
        raise tracer.ProblemError(f'level is easy, medium or hard, not {head["level"]}')
    hints, brute = split(head['hint']), split(head['brute'])
    if len(hints) < 2 or len(brute) != 3 or min(len(split(head['spot'])), len(split(head['trap']))) < 2:
        raise tracer.ProblemError('Needs 2 hints, 2 spots, 2 traps, and brute as "idea | time | space"')
    graded(spec)
    run = tracer.trace(spec)
    steps = len(run['frames'])
    if not MIN_STEPS <= steps <= MAX_STEPS:
        raise tracer.ProblemError(f'The demo has {steps} steps; pick an input that gives {MIN_STEPS} to {MAX_STEPS}')
    long = next((f['note'] for f in run['frames'] if len(f['note']) > CAPTION), None)
    if long:
        raise tracer.ProblemError(f'This caption is too long to read while it plays: {long}')
    demo = spec['demo'].split('\n')
    return {
        'id': f'leetcode-{head["number"]}', 'slug': slug, 'track': 'leetcode', 'number': head['number'], 'title': head['title'],
        'domain': 'DSA', 'category': head['pattern'], 'difficulty': LEVELS[head['level']], 'premium': head.get('premium') == 'yes',
        'statement': head['task'],
        'examples': [{'input': '\n'.join(demo), 'output': run['result']}],
        'card': {
            'intuition': head['idea'], 'analogy': head['eli5'], 'time_complexity': head['time'], 'space_complexity': head['space'],
            'when_to_use': split(head['spot']), 'gotchas': split(head['trap']),
        },
        'approaches': [
            {'name': 'Brute force', 'idea': brute[0], 'time': brute[1], 'space': brute[2]},
            {'name': head.get('name') or head['pattern'], 'idea': head['idea'], 'time': head['time'], 'space': head['space'], 'best': True},
        ],
        'code': '\n'.join(spec['code']),
        'source': body.strip('\n'),
        'visualization': {'type': 'array-bars', 'config': {'frames': run['frames'], 'lines': run['lines']}},
        'exercise': {**exercise(spec, head.get('prompt')), 'hints': hints},
        'lessons': names(head['lessons']),
        'tags': sorted({head['pattern'].lower().replace(' & ', '-').replace(' ', '-'), head['level'], *names(head.get('tags', ''))}),
    }


def amount(text, one=False):
    """What an estimate like "100 M links × 12 months ÷ 2 KB" comes to. Words don't count, `one` stops at the first number."""
    found = re.findall(r'(\d[\d,]*\.?\d*)(?:\s?(k|M|B|T|KB|MB|GB|TB|PB|EB|%)(?![A-Za-z]))?|([×÷+^()]| - )', text)
    if one:
        found = [f for f in found if f[0]][:1]
    signs = {'×': '*', '÷': '/', '^': '**'}
    terms = [f'({float(n.replace(",", ""))} * {SIZES.get(size, 1)})' if n else signs.get(sign, sign) for n, size, sign in found]
    try:
        return eval(' '.join(terms))
    except SyntaxError:
        raise tracer.ProblemError(f'Cannot calculate "{text}"') from None


def design(path, icons):
    head, body = read(path, {*DESIGN_REQUIRED, 'tags', 'zone'}, DESIGN_REQUIRED, {*LISTS, 'zone'}, '(.+)')
    slug = re.sub(r'[^a-z0-9]+', '-', head['title'].lower()).strip('-')
    if path.stem != slug:
        raise tracer.ProblemError(f'The file should be called {slug}.py')
    if head['level'] not in LEVELS:
        raise tracer.ProblemError(f'level is easy, medium or hard, not {head["level"]}')
    for key, least in {'must': 3, 'should': 3, 'spot': 3, 'trap': 3, 'hint': 2}.items():
        head[key] = split(head[key])
        if len(head[key]) < least:
            raise tracer.ProblemError(f'Needs {least} of "{key}", separated by " | "')
    for key, (least, parts) in LISTS.items():
        if len(head[key]) < least:
            raise tracer.ProblemError(f'Needs at least {least} lines "{key}:"')
        if parts:
            rows = [split(x) for x in head[key]]
            wrong = next((x for x, row in zip(head[key], rows) if len(row) != len(parts)), None)
            if wrong:
                raise tracer.ProblemError(f'"{key}:" is {" | ".join(parts)}, not: {wrong}')
            head[key] = [dict(zip(parts, row)) for row in rows]
    for e in head['math']:
        real, said = amount(e['math']), amount(e['result'], one=True)
        if abs(real - said) > 0.1 * abs(real):
            raise tracer.ProblemError(f'"{e["math"]}" is {real:,.4g}, not {e["result"]}')
    unknown = [n for n in head['node'] if n.split(':')[0] not in icons or not re.search(r'@[\d.]+,[\d.]+$', n)]
    if unknown:
        raise tracer.ProblemError(f'A node is icon:Label@x,y with an icon from src/utils/scenes/icons.js, not: {unknown[0]}')
    labels = [re.split(r'[|@]', n.split(':', 1)[1])[0] for n in head['node']]
    play, steps = [], []
    for line in head['step']:
        moves, _, caption = line.partition(' :: ')
        for token in moves.split():
            used = re.match(r'(\d+)[>~!](\d+)|(?:[*+\-?#])?(\d+)', token)
            if not used or any(int(n) >= len(head['node']) for n in used.groups() if n):
                raise tracer.ProblemError(f'There is no such node in "{token}" of: {line}')
        if not 0 < len(caption) <= CAPTION:
            raise tracer.ProblemError(f'A step is "moves :: caption", and the caption has up to {CAPTION} characters: {line}')
        play.append(moves)
        steps.append({'label': labels[place(moves)], 'annotation': caption.strip()})
    spec = tracer.parse(body)
    graded(spec, 2)
    return {
        'id': f'design-{slug}', 'slug': slug, 'track': 'system-design', 'title': head['title'],
        'domain': 'Software Engineering', 'category': head['group'], 'difficulty': LEVELS[head['level']],
        'statement': head['task'],
        'card': {
            'intuition': head['idea'], 'analogy': head['eli5'], 'time_complexity': head['time'], 'space_complexity': head['space'],
            'when_to_use': head['spot'], 'gotchas': head['trap'],
        },
        'requirements': {'functional': head['must'], 'quality': head['should']},
        'estimates': head['math'], 'api': head['api'], 'data': head['store'], 'deepDives': head['deep'], 'tradeoffs': head['choice'], 'followups': head['ask'],
        'visualization': {
            'type': 'architecture-diagram',
            'config': {'scene': {'kind': 'net', 'nodes': head['node'], **({'zones': head['zone']} if head['zone'] else {}), 'play': play}, 'steps': steps},
        },
        'exercise': {**exercise(spec, head['prompt']), 'hints': head['hint']},
        'lessons': names(head['lessons']), 'related': names(head['related']),
        'tags': sorted({'system-design', head['level'], *names(head.get('tags', ''))}),
    }


def place(moves):
    """The node a step is about: the one that lights up, else where the last request goes, else the first one named."""
    found = re.search(r'\*(\d+)', moves) or re.search(r'.*\d>(\d+)', moves) or re.search(r'(\d+)', moves)
    return int(found[1])


def names(text):
    return [x.strip() for x in text.split(',') if x.strip()]


def relate(problems):
    """Up to four problems that use the same pattern: the ones closest in difficulty."""
    order = list(LEVELS.values())
    for p in problems:
        same = [q for q in problems if q['category'] == p['category'] and q is not p]
        same.sort(key=lambda q: (abs(order.index(q['difficulty']) - order.index(p['difficulty'])), abs(q['number'] - p['number'])))
        p['related'] = [q['slug'] for q in same[:4]]


def collect(folder, make, errors):
    made = []
    for path in sorted(folder.glob('*.py')):
        try:
            made.append(make(path))
        except tracer.ProblemError as e:
            errors.append(f'{path.name}: {e}')
        except Exception as e:
            errors.append(f'{path.name}: {type(e).__name__}: {e}')
    return made


def main(args):
    checking, only, errors = '--check' in args, next((a for a in args if not a.startswith('-')), None), []
    icons = set(re.findall(r"^\s*'?([a-z0-9-]+)'?:", (ROOT / 'src/utils/scenes/icons.js').read_text(encoding='utf-8'), re.M))
    problems = collect(SOURCE, build, errors)
    designs = collect(DESIGNS, lambda path: design(path, icons), errors)
    for key, group in (('number', problems), ('slug', [*problems, *designs])):
        seen = [p[key] for p in group]
        errors += [f'Two problems have the {key} {x}' for x in {x for x in seen if seen.count(x) > 1}]
    concepts = {json.loads(p.read_text(encoding='utf-8'))['slug'] for p in (ROOT / 'src/data/concepts').glob('*.json')}
    errors += [f'{p["slug"]}: no lesson called {x}' for p in [*problems, *designs] for x in p['lessons'] if x not in concepts]
    errors += [f'{p["slug"]}: no design called {x}' for p in designs for x in p['related'] if x not in {d['slug'] for d in designs}]
    for p in problems:
        if only and only in p['slug']:
            config = p['visualization']['config']
            for frame, line in zip(config['frames'], config['lines']):
                print(f'{line + 1:>3}  {frame["note"]}')
                if '--frames' in args:
                    print('      ' + json.dumps({k: v for k, v in frame.items() if k != 'note'}, ensure_ascii=False))
    if errors:
        print('\n'.join(errors))
        print(f'\n{len(errors)} thing(s) to fix, {len(problems) + len(designs)} files are fine.')
        return 1

    relate(problems)
    dump = lambda data: json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
    files = {folder / f'{p["slug"]}.json': dump(p) for folder, group in ((OUT, problems), (DESIGNS_OUT, designs)) for p in group}
    # What lists and search need; a page loads the rest of its problem when it opens
    files[CATALOG] = '[\n' + ',\n'.join(
        json.dumps({k: p[k] for k in ('track', 'number', 'slug', 'title', 'domain', 'category', 'difficulty', 'premium', 'tags') if k in p} | {'summary': shorten(p['statement'], 150, placeholder='…'), 'card': {'intuition': p['card']['intuition']}}, ensure_ascii=False)
        for p in [*sorted(problems, key=lambda p: p['number']), *designs]
    ) + '\n]\n'
    stale = [f for folder in (OUT, DESIGNS_OUT) for f in folder.glob('*.json') if f not in files]
    changed = [f for f, text in files.items() if not f.exists() or f.read_text(encoding='utf-8') != text]
    if checking:
        if stale or changed:
            print('Out of date, run `npm run problems`:', *[f.name for f in [*stale, *changed]][:10])
            return 1
    else:
        for folder in (OUT, DESIGNS_OUT):
            folder.mkdir(parents=True, exist_ok=True)
        for f in stale:
            f.unlink()
        for f in changed:
            f.write_text(files[f], encoding='utf-8')
    tests = sum(p['exercise']['test_code'].count('assert ') for p in [*problems, *designs])
    steps = sum(len(p['visualization']['config']['frames']) for p in problems)
    print(f'{len(problems)} problems and {len(designs)} system designs: {tests} tests pass, {sum(len(d["estimates"]) for d in designs)} estimates add up, {steps} steps drawn. {len(changed)} files {"stale" if checking else "written"}.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))

#!/usr/bin/env python3
"""
Builds the LeetCode problem pages from content/problems/*.py.

    npm run problems              check and build everything
    npm run problems -- two-sum   the same, and print the captions of one problem (--frames for the pictures too)
    npm run problems -- --check   fail if the generated files are out of date (writes nothing)

For every file it runs the solution against its tests, runs the demo through the tracer to get the
step-by-step pictures, and writes src/data/problems/leetcode/<slug>.json. The format of a problem file is
described in docs/PROBLEM_FORMAT.md. Needs Python 3.12 or later and nothing else.
"""
import json
import re
import sys
from pathlib import Path
from textwrap import shorten

ROOT = Path(__file__).resolve().parent.parent
SOURCE, OUT = ROOT / 'content/problems', ROOT / 'src/data/problems/leetcode'
CATALOG = ROOT / 'src/data/problems/catalog.json'
sys.path.insert(0, str(ROOT / 'src/utils/tracer'))
sys.dont_write_bytecode = True
import tracer  # noqa: E402

LEVELS = {'easy': 'beginner', 'medium': 'intermediate', 'hard': 'advanced'}
REQUIRED = ('level', 'pattern', 'task', 'idea', 'eli5', 'time', 'space', 'brute', 'spot', 'trap', 'hint', 'lessons')
FIELDS = {*REQUIRED, 'slug', 'premium', 'tags', 'prompt', 'name'}
MIN_STEPS, MAX_STEPS = 4, 45


def split(text):
    return [x.strip() for x in text.split(' | ') if x.strip()]


def read(path):
    """The header (a docstring of `key: value` lines) and the code below it."""
    match = re.match(r'"""\n(.*?)\n"""\n(.*)', path.read_text(encoding='utf-8'), re.S)
    if not match:
        raise tracer.ProblemError('The file must start with a """ header')
    first, *lines = match[1].split('\n')
    title = re.fullmatch(r'(\d+)\. (.+)', first)
    if not title:
        raise tracer.ProblemError(f'The first line must look like "1. Two Sum": {first}')
    head, key = {'number': int(title[1]), 'title': title[2]}, None
    for line in lines:
        pair = re.match(r'([a-z0-9]+): (.*)', line)
        if pair and not line.startswith(' '):
            key = pair[1]
            if key not in FIELDS or key in head:
                raise tracer.ProblemError(f'Unknown or repeated field "{key}"')
            head[key] = pair[2].strip()
        elif key and line.strip():
            head[key] += ' ' + line.strip()
    missing = [k for k in REQUIRED if not head.get(k)]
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


def build(path):
    head, body = read(path)
    spec = {**tracer.parse(body), 'strict': True}
    slug = head.get('slug') or re.sub(r'[^a-z0-9]+', '-', head['title'].lower().replace("'", '')).strip('-')
    if path.stem != f'{head["number"]:04d}-{slug}':
        raise tracer.ProblemError(f'The file should be called {head["number"]:04d}-{slug}.py')
    if head['level'] not in LEVELS:
        raise tracer.ProblemError(f'level is easy, medium or hard, not {head["level"]}')
    for name, least in (('tests', 3), ('blanks', 1)):
        if len(spec[name]) < least:
            raise tracer.ProblemError(f'Needs at least {least} {name}')
    hints, brute = split(head['hint']), split(head['brute'])
    if len(hints) < 2 or len(brute) != 3 or min(len(split(head['spot'])), len(split(head['trap']))) < 2:
        raise tracer.ProblemError('Needs 2 hints, 2 spots, 2 traps, and brute as "idea | time | space"')
    failed = tracer.check(spec)
    if failed:
        raise tracer.ProblemError('\n  '.join(failed))
    run = tracer.trace(spec)
    steps = len(run['frames'])
    if not MIN_STEPS <= steps <= MAX_STEPS:
        raise tracer.ProblemError(f'The demo has {steps} steps; pick an input that gives {MIN_STEPS} to {MAX_STEPS}')
    long = next((f['note'] for f in run['frames'] if len(f['note']) > 190), None)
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
        'lessons': [x.strip() for x in head['lessons'].split(',')],
        'tags': sorted({head['pattern'].lower().replace(' & ', '-').replace(' ', '-'), head['level'], *[x.strip() for x in head.get('tags', '').split(',') if x.strip()]}),
    }


def relate(problems):
    """Up to four problems that use the same pattern: the ones closest in difficulty."""
    order = list(LEVELS.values())
    for p in problems:
        same = [q for q in problems if q['category'] == p['category'] and q is not p]
        same.sort(key=lambda q: (abs(order.index(q['difficulty']) - order.index(p['difficulty'])), abs(q['number'] - p['number'])))
        p['related'] = [q['slug'] for q in same[:4]]


def main(args):
    checking, only = '--check' in args, next((a for a in args if not a.startswith('-')), None)
    problems, errors = [], []
    for path in sorted(SOURCE.glob('*.py')):
        try:
            problem = build(path)
            problems.append(problem)
            if only and only in path.stem:
                for frame, line in zip(problem['visualization']['config']['frames'], problem['visualization']['config']['lines']):
                    print(f'{line + 1:>3}  {frame["note"]}')
                    if '--frames' in args:
                        print('      ' + json.dumps({k: v for k, v in frame.items() if k != 'note'}, ensure_ascii=False))
        except tracer.ProblemError as e:
            errors.append(f'{path.name}: {e}')
        except Exception as e:
            errors.append(f'{path.name}: {type(e).__name__}: {e}')
    for key in ('number', 'slug'):
        seen = [p[key] for p in problems]
        errors += [f'Two problems have the {key} {x}' for x in {x for x in seen if seen.count(x) > 1}]
    concepts = {json.loads(p.read_text())['slug'] for p in (ROOT / 'src/data/concepts').glob('*.json')}
    errors += [f'{p["slug"]}: no lesson called {x}' for p in problems for x in p['lessons'] if x not in concepts]
    if errors:
        print('\n'.join(errors))
        print(f'\n{len(errors)} problem(s) to fix, {len(problems)} fine.')
        return 1

    relate(problems)
    dump = lambda data: json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
    files = {OUT / f'{p["slug"]}.json': dump(p) for p in problems}
    designs = [json.loads(p.read_text(encoding='utf-8')) for p in sorted((ROOT / 'src/data/problems/system-design').glob('*.json'))]
    # What lists and search need; a page loads the rest of its problem when it opens
    files[CATALOG] = '[\n' + ',\n'.join(
        json.dumps({k: p[k] for k in ('track', 'number', 'slug', 'title', 'domain', 'category', 'difficulty', 'premium', 'tags') if k in p} | {'summary': shorten(p['statement'], 150, placeholder='…'), 'card': {'intuition': p['card']['intuition']}}, ensure_ascii=False)
        for p in [*sorted(problems, key=lambda p: p['number']), *designs]
    ) + '\n]\n'
    stale = [f for f in OUT.glob('*.json') if f not in files]
    changed = [f for f, text in files.items() if not f.exists() or f.read_text(encoding='utf-8') != text]
    if checking:
        if stale or changed:
            print('Out of date, run `npm run problems`:', *[f.name for f in [*stale, *changed]][:10])
            return 1
    else:
        OUT.mkdir(parents=True, exist_ok=True)
        for f in stale:
            f.unlink()
        for f in changed:
            f.write_text(files[f], encoding='utf-8')
    tests = sum(p['exercise']['test_code'].count('assert ') for p in problems)
    print(f'{len(problems)} problems, {tests} tests pass, {sum(len(p["visualization"]["config"]["frames"]) for p in problems)} steps drawn, {len(designs)} system designs. {len(changed)} files {"stale" if checking else "written"}.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))

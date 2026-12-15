#!/usr/bin/env python3
"""Record a finished agile-loops round: snapshot dist/index.html, add a timeline
entry and advance iteration-state.json (atomic writes).

python3 tools/round.py --v 3 --title "..." --direction core-interaction \
  --hypothesis "..." --outcome kept|combined|discarded [--featured] --note "..." --brief "..."
"""
import argparse, json, os, shutil, datetime, math

ap = argparse.ArgumentParser()
ap.add_argument('--v', type=int, required=True)
ap.add_argument('--title', required=True)
ap.add_argument('--direction', required=True)
ap.add_argument('--hypothesis', required=True)
ap.add_argument('--outcome', required=True, choices=['kept', 'combined', 'discarded'])
ap.add_argument('--featured', action='store_true')
ap.add_argument('--note', required=True)
ap.add_argument('--brief', required=True)
ap.add_argument('--unverified', default=None)
ap.add_argument('--no-snapshot', action='store_true')
a = ap.parse_args()

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(p):
    with open(os.path.join(root, p)) as f: return json.load(f)
def save(p, data):
    full = os.path.join(root, p); tmp = full + '.tmp'
    with open(tmp, 'w') as f: json.dump(data, f, indent=2); f.write('\n')
    os.replace(tmp, full)

state = load('iteration-state.json')
tl = load('versions/timeline.json')
assert a.v == state['last_completed_version'] + 1, f"expected v{state['last_completed_version'] + 1}"
if not a.no_snapshot:
    d = os.path.join(root, 'versions', f'v{a.v}')
    os.makedirs(d, exist_ok=True)
    shutil.copy(os.path.join(root, 'dist', 'index.html'), os.path.join(d, 'index.html'))
rpc = state['settings']['rounds_per_cycle']
cycle = math.ceil(a.v / rpc)  # absolute, so run 2 continues at cycle 7
today = datetime.date.today().isoformat()
tl['versions'] = [x for x in tl['versions'] if x['version'] != a.v]
tl['versions'].append({
    'version': a.v, 'cycle': cycle, 'title': a.title, 'direction': a.direction,
    'hypothesis': a.hypothesis, 'outcome': a.outcome, 'featured': a.featured,
    'note': a.note, 'path': f'versions/v{a.v}/index.html', 'date': today,
})
tl['versions'].sort(key=lambda x: x['version'])
if a.outcome in ('kept', 'combined'):
    state['strongest_version'] = a.v
tl['current_best'] = state['strongest_version']
state['last_completed_version'] = a.v
state['in_progress_round'] = None
state['next_round_brief'] = a.brief
if a.unverified:
    state['unverified'].append(f'v{a.v}: {a.unverified}')
state['updated'] = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
save('versions/timeline.json', tl)
save('iteration-state.json', state)
print(f"v{a.v} recorded ({a.outcome}); strongest v{state['strongest_version']}; cycle {cycle}")

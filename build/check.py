# Checks the refreshed draw data before the site is rebuilt and published.
# python3 -I check.py <old damacai_4d_history.json> <work folder with the new JSON files>
# Fails (exit 1) if any game lost draws, dates aren't in order, or the newest Damacai draw moved backwards.
import sys, json, datetime as dt
old = json.load(open(sys.argv[1])); work = sys.argv[2]
new = json.load(open(f'{work}/damacai_4d_history.json'))
assert len(new) >= len(old), ('Damacai lost draws', len(old), len(new))
assert new[-1]['date'] >= old[-1]['date'], 'newest Damacai draw moved backwards'
today = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date().isoformat()
for name in ('damacai', 'magnum', 'toto'):
    d = json.load(open(f'{work}/{name}_4d_history.json'))
    ds = [v['date'] for v in d]
    assert ds == sorted(ds) and len(ds) == len(set(ds)), f'{name}: dates out of order or repeated'
    assert len(d) > 5000, f'{name}: only {len(d)} draws'
    assert ds[-1] <= today, f'{name}: a draw dated after today'
    for v in d:
        nums = [v['first'], v['second'], v['third']] + v['starters'] + v['consolation']
        assert all(len(n) == 4 and n.isdigit() for n in nums), f'{name} {v["date"]}: bad number'
print('ok', len(new) - len(old), 'new Damacai draws; newest', new[-1]['date'])

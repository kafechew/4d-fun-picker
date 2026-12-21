# Turns the riverbird83/malaysia-4d CSVs into the site's history JSON format.
# python3 -I mt_data.py <damacai_history.json> <damacai_draws.csv> <magnum_draws.csv> <sportstoto_draws.csv> <outdir>
# - Adds any Damacai draws newer than the history file (same source as 2005 onwards).
# - Writes magnum_4d_history.json and toto_4d_history.json (Toto consolation is empty where the source has none).
# - Also writes damacai_4d_history.csv next to the JSON.
import sys, json, csv, datetime as dt
hist, dcsv, mcsv, tcsv, out = sys.argv[1:6]
def n(x):
    x = x.strip()
    if x.endswith('.0'): x = x[:-2]
    if x == '': return ''
    assert x.isdigit() and len(x) <= 4, x
    return x.zfill(4)
def load(path, src):
    data = []
    for r in csv.DictReader(open(path)):
        d = r['date']; dt.date.fromisoformat(d)
        top = [n(r[f'prize_{i}']) for i in (1, 2, 3)]
        st = [n(r[f'special_{i}']) for i in range(1, 11)]
        co = [n(r[f'consol_{i}']) for i in range(1, 11)]
        if '' in top or '' in st: print('skip', src, d); continue
        if '' in co:
            assert all(c == '' for c in co), (d, co); co = []
        data.append(dict(date=d, first=top[0], second=top[1], third=top[2], starters=st, consolation=co, source=src))
    data.sort(key=lambda v: v['date'])
    ds = [v['date'] for v in data]; assert len(ds) == len(set(ds))
    return data
H = json.load(open(hist)); last = H[-1]['date']
new = [v for v in load(dcsv, 'riverbird83/malaysia-4d') if v['date'] > last]
assert all(len(v['consolation']) == 10 for v in new)
H += new
json.dump(H, open(f'{out}/damacai_4d_history.json', 'w'), separators=(',', ':'))
with open(f'{out}/damacai_4d_history.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['date', 'weekday', 'first', 'second', 'third', 'starters', 'consolation', 'source'])
    for v in H:
        w.writerow([v['date'], dt.date.fromisoformat(v['date']).strftime('%a'), v['first'], v['second'], v['third'], ' '.join(v['starters']), ' '.join(v['consolation']), v['source']])
print('damacai added', [v['date'] for v in new], 'total', len(H))
for name, path in (('magnum', mcsv), ('toto', tcsv)):
    D = load(path, 'riverbird83/malaysia-4d')
    json.dump(D, open(f'{out}/{name}_4d_history.json', 'w'), separators=(',', ':'))
    print(name, len(D), D[0]['date'], D[-1]['date'], 'no consolation:', sum(1 for v in D if not v['consolation']))

# Builds the data for the TCC scrollytelling (7 steps, decided in the 2026-12-09 grill). Everything is real data
# from ~/GIT/tcc-urbs (week 03–09/10/2026); Part 1 is one day, Wednesday 07/10/2026.
#  1) the city waking up: every bus trail from 4h to 8h, rasterized with the time each pixel was first reached
#     (R = time index 1..255, G = density), so the browser can grow the trails with the scroll clock;
#  2) cleaning: every reading of line 541 that day, tagged with the clean_telemetry step that drops it;
#  3) one trip (GC017, 06h03, towards Terminal Sítio Cercado): readings, the same readings on the route, stop times;
#  4) the event log rows of that trip plus the next ones of the morning, and the week totals;
#  5–7) the process of the week for that direction: stops, directly-follows edges (trips), skip rates, median times.
# Run: ~/GIT/tcc-urbs/.venv/bin/python -I -B scripts/prep-tcc-story.py <raw541_csv>
# (<raw541_csv> = every raw reading of line 541 in the week, extracted from data/dados_em_tempo_real_2026).
import csv, json, math, sys, glob
from collections import Counter
from datetime import datetime
import numpy as np
import pandas as pd
from PIL import Image, ImageFilter

REPO = '/home/arosisca/GIT/tcc-urbs'
sys.path.insert(0, REPO)
from src.etl.repository import _fix_encoding  # noqa: E402

D = f'{REPO}/data'
DAY = '2026-10-07'
OUT_JSON = '/home/arosisca/GIT/portfolio-site/src/components/prototype/tcc-story.json'
OUT_IMG = '/home/arosisca/GIT/portfolio-site/public/projetos/tcc/'
RAW541 = sys.argv[1]
W, H = 640, 400
CASE = 'GC017_541_2-1_2026-10-07_V6'
SENT = 'Terminal Sítio Cercado'

lat0 = -25.47
cx = math.cos(math.radians(lat0))
def proj(lon, lat):  # metres east / south of (-49.27, lat0)
    return (np.asarray(lon) + 49.27) * 111320 * cx, (lat0 - np.asarray(lat)) * 110540
def f(s): return float(str(s).replace(',', '.'))
def haversine(lat1, lon1, lat2, lon2):
    p = np.pi / 180
    a = np.sin((lat2 - lat1) * p / 2) ** 2 + np.cos(lat1 * p) * np.cos(lat2 * p) * np.sin((lon2 - lon1) * p / 2) ** 2
    return 12742000 * np.arcsin(np.sqrt(a))
def fit(lo, hi, margin):  # frame [x0, y0, metres per unit] that fits the box into W x H
    m = max((hi[0] - lo[0]) / (W * margin), (hi[1] - lo[1]) / (H * margin))
    c = (np.array(lo) + np.array(hi)) / 2
    return [round(float(c[0] - W / 2 * m), 1), round(float(c[1] - H / 2 * m), 1), round(float(m), 4)]
def log(*a): print(*a, file=sys.stderr)

# ---------- 1) the city, 4h–8h ----------
cols = ['COD', 'LAT', 'LON', 'CODIGOLINHA', 'request_timestamp']
parts = []
for h in range(4, 12):
    p = pd.read_csv(f'{D}/dados_em_tempo_real_2026/{DAY}/{DAY}_{h:02d}-00.csv', usecols=cols, dtype=str, engine='pyarrow')
    parts.append(p)
city = pd.concat(parts, ignore_index=True)
city = city[city.CODIGOLINHA != 'REC'].dropna(subset=['LAT', 'LON'])
city['lat'] = city.LAT.map(f); city['lon'] = city.LON.map(f)
city['ts'] = pd.to_datetime(city.request_timestamp, format='mixed')
city = city.drop_duplicates(['COD', 'request_timestamp']).sort_values(['COD', 'ts'])
city['x'], city['y'] = proj(city.lon.values, city.lat.values)
morning = city[city.ts < f'{DAY} 08:00:00']
log('city rows 4h-12h', len(city), 'morning', len(morning), 'buses', morning.COD.nunique())

lo = np.percentile(morning[['x', 'y']].values, 0.5, axis=0); hi = np.percentile(morning[['x', 'y']].values, 99.5, axis=0)
F_CITY = fit(lo, hi, 0.94)
RS = 2  # raster pixels per frame unit
RW, RH = W * RS, H * RS
# segments between consecutive readings of the same bus (<= 90 s apart, <= 1.2 km), sampled every half pixel
m = morning
same = (m.COD.values[1:] == m.COD.values[:-1])
dt = (m.ts.values[1:] - m.ts.values[:-1]) / np.timedelta64(1, 's')
x0, y0, x1, y1 = m.x.values[:-1], m.y.values[:-1], m.x.values[1:], m.y.values[1:]
dist = np.hypot(x1 - x0, y1 - y0)
ok = same & (dt <= 90) & (dist <= 1200) & (dist >= 5)
t_rel = ((m.ts.values - np.datetime64(f'{DAY}T04:00:00')) / np.timedelta64(1, 's')).astype(float)
t0s, t1s = t_rel[:-1][ok], t_rel[1:][ok]
x0, y0, x1, y1 = x0[ok], y0[ok], x1[ok], y1[ok]
upx = F_CITY[2] / RS  # metres per raster pixel
n = np.maximum(2, np.ceil(np.hypot(x1 - x0, y1 - y0) / upx * 2)).astype(int)
idx = np.repeat(np.arange(len(n)), n)
k = (np.arange(n.sum()) - np.repeat(np.cumsum(n) - n, n)) / np.repeat(n - 1, n)
px = ((x0[idx] + (x1 - x0)[idx] * k) - F_CITY[0]) / upx
py = ((y0[idx] + (y1 - y0)[idx] * k) - F_CITY[1]) / upx
pt = t0s[idx] + (t1s - t0s)[idx] * k
xi, yi = px.astype(int), py.astype(int)
inb = (xi >= 0) & (xi < RW) & (yi >= 0) & (yi < RH)
flat = yi[inb] * RW + xi[inb]
first = np.full(RW * RH, np.inf); np.minimum.at(first, flat, pt[inb])
cnt = np.bincount(flat, minlength=RW * RH).astype(float)
tidx = np.where(np.isfinite(first), 1 + np.floor(np.clip(first / (4 * 3600), 0, 0.9999) * 255), 0).astype(np.uint8)
dens = np.log1p(cnt); dens = np.clip(dens / np.percentile(dens[dens > 0], 99), 0, 1) ** 0.6
rgb = np.zeros((RH, RW, 3), np.uint8)
rgb[..., 0] = tidx.reshape(RH, RW); rgb[..., 1] = (np.where(tidx > 0, np.maximum(dens, 0.12), 0) * 255).reshape(RH, RW).astype(np.uint8)
Image.fromarray(rgb, 'RGB').save(OUT_IMG + 'story-city-time.png', optimize=True)
log('city raster px lit', int((tidx > 0).sum()), 'segments', int(ok.sum()))

# ---------- 2) cleaning, line 541 on DAY ----------
raw = pd.read_csv(RAW541, dtype=str)
raw = raw[raw.request_timestamp.str.startswith(DAY)].copy()
raw['lat'] = raw.LAT.map(f); raw['lon'] = raw.LON.map(f)
raw['ts'] = pd.to_datetime(raw.request_timestamp, format='mixed')
raw['cat'] = ''
raw.loc[raw.SITUACAO.isna() | raw.SENT.isna(), 'cat'] = 'null'
dup = raw.duplicated(['COD', 'request_timestamp']) & (raw.cat == '')
raw.loc[dup, 'cat'] = 'dup'
live = raw[raw.cat == ''].sort_values(['COD', 'ts'])
prev_lat = live.groupby('COD').lat.shift(1); prev_lon = live.groupby('COD').lon.shift(1)
d = haversine(live.lat, live.lon, prev_lat, prev_lon)
raw.loc[live.index[(d < 5.0).fillna(False).values], 'cat'] = 'stationary'
shape = pd.DataFrame(json.load(open(f'{D}/static_cache/541_shape.json', encoding='utf-8')))
shape['lat'] = shape.LAT.map(f); shape['lon'] = shape.LON.map(f)
rest = raw[raw.cat == '']
mind = np.array([haversine(np.full(len(shape), a), np.full(len(shape), b), shape.lat.values, shape.lon.values).min() for a, b in zip(rest.lat, rest.lon)])
raw.loc[rest.index[mind > 500], 'cat'] = 'outlier'
raw.loc[raw.cat == '', 'cat'] = 'kept'
counts = raw.cat.value_counts().to_dict()
counts = {'raw': len(raw), 'null': counts.get('null', 0), 'dup': counts.get('dup', 0), 'stationary': counts.get('stationary', 0), 'outlier': counts.get('outlier', 0), 'kept': counts.get('kept', 0)}
log('cleaning', counts)
assert counts['raw'] == 11845 and counts['kept'] == 4027, counts
raw['x'], raw['y'] = proj(raw.lon.values, raw.lat.values)
raw['gx'] = (raw.x / 4).round().astype(int) * 4; raw['gy'] = (raw.y / 4).round().astype(int) * 4
CATS = ['null', 'stationary', 'outlier', 'kept']
grp = raw.groupby(['gx', 'gy', 'cat']).size().reset_index(name='n')
clean_pts = [[int(r.gx), int(r.gy), CATS.index(r.cat), int(r.n)] for r in grp.itertuples() if r.cat in CATS]
lo = np.percentile(raw[['x', 'y']].values, 0.3, axis=0); hi = np.percentile(raw[['x', 'y']].values, 99.7, axis=0)
F_LINE = fit(lo, hi, 0.9)
shapes = []
for code, g in shape.groupby('SHP'):
    sx, sy = proj(g.lon.values, g.lat.values); shapes.append([[int(round(a)), int(round(b))] for a, b in zip(sx, sy)])

# faint street texture around the line: the morning's readings of every bus near it
fx0, fy0, fm = F_LINE
LS = 2
sel = city[(city.x > fx0 - 200) & (city.x < fx0 + W * fm + 200) & (city.y > fy0 - 200) & (city.y < fy0 + H * fm + 200)]
img = np.zeros((H * LS, W * LS))
xi = ((sel.x - fx0) / fm * LS).astype(int).values; yi = ((sel.y - fy0) / fm * LS).astype(int).values
okb = (xi >= 0) & (xi < W * LS) & (yi >= 0) & (yi < H * LS)
np.add.at(img, (yi[okb], xi[okb]), 1)
img = np.log1p(img); img = np.clip(img / np.percentile(img[img > 0], 99.5), 0, 1) ** 0.7
a = Image.fromarray((img * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.0)).point(lambda v: int(v * 0.75))
rgba = Image.new('RGBA', (W * LS, H * LS), (140, 140, 150, 0)); rgba.putalpha(a)
rgba.save(OUT_IMG + 'story-541-bg.webp', 'WEBP', quality=80, method=6)

# ---------- 3) one trip ----------
pontos = pd.DataFrame(json.load(open(f'{D}/static_cache/541_pontos.json', encoding='utf-8')))
for c in ('NOME', 'SENTIDO'): pontos[c] = pontos[c].apply(_fix_encoding)
pontos['SEQ'] = pontos.SEQ.astype(int); pontos['NUM'] = pontos.NUM.astype(str)
pontos['lat'] = pontos.LAT.map(f); pontos['lon'] = pontos.LON.map(f)
key2sent = {(r.SEQ, r.NUM): r.SENTIDO for r in pontos.itertuples()}
ev = pd.read_csv(f'{D}/dados_processados/event_log_541_2026-10-03_2026-10-09.csv')
ev['interpolated'] = ev.interpolated.astype(str).str.lower().isin(['true', '1'])
ev['ts'] = pd.to_datetime(ev['time:timestamp'], format='mixed')
ev['sent'] = [key2sent.get((int(s), str(n))) for s, n in zip(ev.stop_seq, ev.stop_num)]
case_sent = ev.groupby('case:concept:name').sent.agg(lambda s: '|'.join(sorted(set(s.dropna()))))
ev['case_sent'] = ev['case:concept:name'].map(case_sent)
WEEK = {'trips': int(ev['case:concept:name'].nunique()), 'events': int(len(ev))}
log('week', WEEK)

stops_dir = pontos[pontos.SENTIDO == SENT].sort_values('SEQ')
trip_ev = ev[ev['case:concept:name'] == CASE].sort_values('ts')
veh = trip_ev['org:resource'].iloc[0]
t_a, t_b = trip_ev.ts.min() - pd.Timedelta(seconds=40), trip_ev.ts.max() + pd.Timedelta(seconds=20)
tr = raw[(raw.COD == veh) & (raw.ts >= t_a) & (raw.ts <= t_b) & (raw.cat == 'kept')].sort_values('ts')
log('trip', CASE, 'events', len(trip_ev), 'readings', len(tr))
# the route this direction runs on: the shape whose points are closest to its stops
sm = np.column_stack(proj(stops_dir.lon.values, stops_dir.lat.values))
def shp(code):
    g = shape[shape.SHP == code]; return np.column_stack(proj(g.lon.values, g.lat.values))
best = min(shape.SHP.unique(), key=lambda c: np.mean([np.min(np.hypot(*(shp(c) - s).T)) for s in sm]))
route = shp(best)
if np.hypot(*(route[0] - sm[0])) > np.hypot(*(route[-1] - sm[0])): route = route[::-1]
seg_a, seg_b = route[:-1], route[1:]
seg_len = np.hypot(*(seg_b - seg_a).T); cum = np.concatenate([[0], np.cumsum(seg_len)])
def snap(pt, min_s):
    dd = seg_b - seg_a
    tt = np.clip(np.einsum('ij,ij->i', pt - seg_a, dd) / np.maximum(seg_len ** 2, 1e-9), 0, 1)
    p = seg_a + dd * tt[:, None]; dist = np.hypot(*(p - pt).T); s = cum[:-1] + tt * seg_len
    dist = np.where(s + 1 < min_s, np.inf, dist)
    i = int(np.argmin(dist)); return p[i], s[i]
reads, smin = [], 0
for r in tr.itertuples():
    p, smin = snap(np.array([r.x, r.y]), smin)
    reads.append([int(round(r.x)), int(round(r.y)), int(round(p[0])), int(round(p[1])), r.ts.strftime('%H:%M:%S')])
passed = {int(r.stop_seq): r for r in trip_ev.itertuples()}
def short(name):
    s = name.split(' - ')[0].replace('Rua ', 'R. ').replace('Des. Carlos Pinheiro Guimarães', 'Des. C. P. Guimarães')
    return 'Terminal Sítio Cercado' if s.startswith('Terminal') else s
trip_stops = []
for st, (sx, sy) in zip(stops_dir.itertuples(), sm):
    e = passed.get(st.SEQ)
    kind = None if e is None else ('est' if e.interpolated else 'obs')
    trip_stops.append([int(round(sx)), int(round(sy)), int(st.SEQ), kind, None if e is None else e.ts.strftime('%H:%M:%S'), short(st.NOME)])
allm = np.vstack([route, [[r[0], r[1]] for r in reads]])
F_TRIP = fit(allm.min(axis=0), allm.max(axis=0), 0.84)
TRIP = {'vehicle': veh, 'start': trip_ev.ts.min().strftime('%H:%M'), 'end': trip_ev.ts.max().strftime('%H:%M'),
        'route': [[int(round(a)), int(round(b))] for a, b in route], 'reads': reads, 'stops': trip_stops}

# ---------- 4) event log rows ----------
def row(r, ours):
    return [f"{r['org:resource']} · {r.ts0.strftime('%Hh%M')}", short(r.NOME), r.ts.strftime('%H:%M:%S'), 1 if r.interpolated else 0, 1 if ours else 0]
names = {(r.SENTIDO, r.SEQ): r.NOME for r in pontos.itertuples()}
ev['NOME'] = [names.get((s, int(q)), '') for s, q in zip(ev.sent, ev.stop_seq)]
ev['ts0'] = ev.groupby('case:concept:name').ts.transform('min')
ours = [row(r, True) for _, r in ev[ev['case:concept:name'] == CASE].sort_values('ts').iterrows()]
nxt = ev[(ev['case:concept:name'] != CASE) & (ev.ts > trip_ev.ts.max()) & (ev.ts.dt.strftime('%Y-%m-%d') == DAY)].sort_values('ts').head(14)
LOG = {'rows': ours, 'more': [row(r, False) for _, r in nxt.iterrows()], **WEEK}

# ---------- 5–7) the process of the week, direction SENT ----------
g = ev[ev.case_sent == SENT].sort_values(['case:concept:name', 'ts'])
traces = g.groupby('case:concept:name').stop_seq.apply(lambda s: tuple(int(v) for v in s))
NT = len(traces)
visits = Counter(s for t in traces for s in set(t))
edges = Counter()
for t in traces:
    for a, b in set(zip(t[:-1], t[1:])): edges[(a, b)] += 1
durs = {}
for cid, gg in g.groupby('case:concept:name'):
    s, t, it = gg.stop_seq.values, gg.ts.values, gg.interpolated.values
    for i in range(1, len(gg)):
        if not it[i] and not it[i - 1]:
            durs.setdefault((int(s[i - 1]), int(s[i])), []).append((t[i] - t[i - 1]) / np.timedelta64(1, 's') / 60)
E = []
for (a, b), c in sorted(edges.items()):
    if b <= a or c / NT < 0.03: continue
    dd = durs.get((a, b), [])
    E.append([a, b, c, round(float(np.median(dd)), 2) if len(dd) >= 30 else None])
NODES = [{'seq': int(st.SEQ), 'name': short(st.NOME), 'visits': visits.get(int(st.SEQ), 0)} for st in stops_dir.itertuples()]
DIAG = {'trips': NT, 'nodes': NODES, 'edges': E}
log('diagram trips', NT, 'edges', len(E), 'slowest', max((e for e in E if e[3]), key=lambda e: e[3]))

out = dict(W=W, H=H, day='07/10/2026', frames={'city': F_CITY, 'line': F_LINE, 'trip': F_TRIP},
           city={'img': '/projetos/tcc/story-city-time.png', 'scale': RS, 'hours': [4, 8]},
           bg={'img': '/projetos/tcc/story-541-bg.webp', 'scale': LS},
           clean={'counts': counts, 'pts': clean_pts}, shapes=shapes, trip=TRIP, log=LOG, diagram=DIAG)
json.dump(out, open(OUT_JSON, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
log('frames', out['frames'], 'clean pts', len(clean_pts), 'json bytes', len(json.dumps(out, separators=(',', ':'), ensure_ascii=False).encode()))

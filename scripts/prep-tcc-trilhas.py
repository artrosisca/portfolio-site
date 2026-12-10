# Builds the data for the TCC scrollytelling "trilhas" (2026-12-09): buses drawn as trails, the scroll moves the
# clock. Everything is real data from ~/GIT/tcc-urbs (read only), Wednesday 07/10/2026:
#  - city:  every bus from 4h to 7h (REC = going to the garage, left out), as paths of GPS fixes;
#  - focus: every bus around line 050 (Interbairros V) from 11h20 to 13h20, line 050 flagged;
#  - hero:  bus JB609 on line 050, every fix 11h30–13h15, with URBS's own SITUACAO2 flag and the distance of each fix
#           to the official route; the facts of its detour (no signal, off the route, stops with no passage) are
#           computed here from the fixes, never typed by hand.
# Times are the GPS fix time (REFRESH), in seconds since midnight. Positions are metres east/south of (-49.27, -25.47).
# Output: public/projetos/tcc/trilhas.bin (Int16 x, y in 2 m units and Uint16 t per vertex; Uint16 vertex count and
# Uint8 kind per path) and src/components/prototype/tcc-trilhas.json (everything else).
# Run: ~/GIT/tcc-urbs/.venv/bin/python -I -B scripts/prep-tcc-trilhas.py
import json, math, sys
import numpy as np
import pandas as pd

R = '/home/arosisca/GIT/tcc-urbs/data'
DAY = '2026-10-07'
OUT_BIN = '/home/arosisca/GIT/portfolio-site/public/projetos/tcc/trilhas.bin'
OUT_JSON = '/home/arosisca/GIT/portfolio-site/src/components/prototype/tcc-trilhas.json'
LINE, HERO = '050', 'JB609'
UNIT = 2.0  # metres per stored unit
LAT0, LON0 = -25.47, -49.27
CX = math.cos(math.radians(LAT0))
def log(*a): print(*a, file=sys.stderr)
def f(s): return float(str(s).replace(',', '.'))
def proj(lon, lat): return (np.asarray(lon, float) - LON0) * 111320 * CX, (LAT0 - np.asarray(lat, float)) * 110540
def hm(t): return f'{int(t // 3600)}h{int(t % 3600 // 60):02d}'

def read_hours(hours, cols):
    parts = [pd.read_csv(f'{R}/dados_em_tempo_real_2026/{DAY}/{DAY}_{h:02d}-00.csv', dtype=str, engine='pyarrow', usecols=cols) for h in hours]
    x = pd.concat(parts, ignore_index=True).dropna(subset=['LAT', 'LON', 'REFRESH'])
    x = x.drop_duplicates(['COD', 'REFRESH']).copy()
    x['t'] = pd.to_timedelta(x.REFRESH).dt.total_seconds()
    x['x'], x['y'] = proj(x.LON.map(f).values, x.LAT.map(f).values)
    return x.sort_values(['COD', 't'])

def simplify(xs, ys, ts, tol):
    # drop a fix when the line between its neighbours, walked in time, passes within tol metres of it
    n = len(xs)
    if n < 3: return list(range(n))
    keep = [0]; i = 0
    while i < n - 1:
        j = i + 2
        while j < n:
            k = np.arange(i + 1, j); a = (ts[k] - ts[i]) / max(ts[j] - ts[i], 1e-6)
            if np.hypot(xs[i] + (xs[j] - xs[i]) * a - xs[k], ys[i] + (ys[j] - ys[i]) * a - ys[k]).max() > tol: break
            j += 1
        i = j - 1; keep.append(i)
    return keep

def paths_of(df, tol, kind_of):
    # one path per run of fixes of a bus: a new path after a gap (no fix for 150 s or a jump of 1.2 km)
    out = []
    for cod, g in df.groupby('COD', sort=False):
        xs, ys, ts = g.x.values, g.y.values, g.t.values
        mv = np.r_[True, np.hypot(np.diff(xs), np.diff(ys)) >= 3]  # repeats of the same position add nothing
        xs, ys, ts, lines = xs[mv], ys[mv], ts[mv], g.CODIGOLINHA.values[mv]
        cut = np.where((np.diff(ts) > 150) | (np.hypot(np.diff(xs), np.diff(ys)) > 1200))[0] + 1
        for a, b in zip(np.r_[0, cut], np.r_[cut, len(xs)]):
            if b - a < 2: continue
            k = simplify(xs[a:b], ys[a:b], ts[a:b], tol)
            idx = np.arange(a, b)[k]
            for s in range(0, len(idx), 60000):
                part = idx[max(0, s - 1):s + 60000]
                out.append((kind_of(cod, lines[a]), xs[part], ys[part], ts[part]))
    return out

def seg_dist(px, py, segs):
    ax, ay, bx, by = segs.T
    X, Y = np.asarray(px)[:, None], np.asarray(py)[:, None]
    vx, vy = bx - ax, by - ay; L = vx * vx + vy * vy + 1e-9
    t = np.clip(((X - ax) * vx + (Y - ay) * vy) / L, 0, 1)
    return np.sqrt((ax + t * vx - X) ** 2 + (ay + t * vy - Y) ** 2).min(1)

COLS = ['COD', 'REFRESH', 'LAT', 'LON', 'CODIGOLINHA', 'SITUACAO2', 'SENT']

# ---------- the official route and stops of line 050 ----------
shape = pd.DataFrame(json.load(open(f'{R}/static_cache/{LINE}_shape.json', encoding='utf-8')))
stops = pd.DataFrame(json.load(open(f'{R}/static_cache/{LINE}_pontos.json', encoding='utf-8')))
stops['seq'] = stops.SEQ.astype(int)
stops['x'], stops['y'] = proj(stops.LON.map(f).values, stops.LAT.map(f).values)
ida = stops[stops.SENTIDO == 'Terminal Oficinas'].sort_values('seq')  # Terminal Fazendinha -> Terminal Oficinas
routes = {}
for shp, g in shape.groupby('SHP'):
    x, y = proj(g.LON.map(f).values, g.LAT.map(f).values)
    routes[shp] = np.c_[x, y]
# the IDA shape is the one that starts at Terminal Fazendinha and ends at Terminal Oficinas
first, last = ida.iloc[0], ida.iloc[-1]
def score(p): return np.hypot(*(p[0] - [first.x, first.y])) + np.hypot(*(p[-1] - [last.x, last.y]))
ida_shp = min(routes, key=lambda k: score(routes[k]))
route_ida = routes[ida_shp]
all_segs = np.vstack([np.c_[r[:-1], r[1:]] for r in routes.values()])
log('route IDA', ida_shp, len(route_ida), 'pts; stops IDA', len(ida))

# ---------- city, 4h-7h ----------
city = read_hours(range(4, 8), COLS)
city = city[(city.CODIGOLINHA != 'REC') & (city.t >= 4 * 3600) & (city.t < 7 * 3600)]
lo = np.percentile(city[['x', 'y']].values, 0.5, axis=0); hi = np.percentile(city[['x', 'y']].values, 99.5, axis=0)
city = city[(city.x >= lo[0] - 3000) & (city.x <= hi[0] + 3000) & (city.y >= lo[1] - 3000) & (city.y <= hi[1] + 3000)]
P_city = paths_of(city, 25, lambda cod, line: 0)
log('city buses', city.COD.nunique(), 'paths', len(P_city), 'vertices', sum(len(p[1]) for p in P_city))

# ---------- around line 050, 11h20-13h20 ----------
rx0, ry0 = route_ida.min(0) - 2500; rx1, ry1 = route_ida.max(0) + 2500
near = read_hours(range(11, 14), COLS)
near = near[(near.CODIGOLINHA != 'REC') & (near.t >= 11 * 3600 + 20 * 60) & (near.t < 13 * 3600 + 20 * 60)]
near = near[(near.x >= rx0) & (near.x <= rx1) & (near.y >= ry0) & (near.y <= ry1) & (near.COD != HERO)]
P_near = paths_of(near, 15, lambda cod, line: 2 if line == LINE else 1)
log('near buses', near.COD.nunique(), 'paths', len(P_near), 'vertices', sum(len(p[1]) for p in P_near))

# ---------- the hero bus ----------
h = read_hours(range(11, 14), COLS)
h = h[(h.COD == HERO) & (h.t >= 11 * 3600 + 30 * 60) & (h.t <= 13 * 3600 + 15 * 60)].copy()
assert (h.CODIGOLINHA == LINE).all(), h.CODIGOLINHA.value_counts()
h['d'] = seg_dist(h.x.values, h.y.values, all_segs)
h['fora'] = h.SITUACAO2 == 'FORA DA ROTA'
dt = np.r_[0, np.diff(h.t.values)]; step = np.r_[0, np.hypot(np.diff(h.x.values), np.diff(h.y.values))]
# a segment is "no signal" when the fixes stop for over 2 min, or when the position jumps faster than a bus can go
nosig = (dt > 120) | (step / np.maximum(dt, 1) > 25)
# the position frozen in place: the same coordinates for over 3 min
frozen = (step < 3) & (dt > 0)
# a jump out of a position frozen for over 3 min: the fixes in between were stale, the path is unknown
first_t = pd.Series(h.t.values).groupby(np.cumsum(~frozen)).transform('min').values
stale_jump = np.r_[False, (~frozen[1:]) & frozen[:-1] & ((h.t.values[:-1] - first_t[:-1]) > 180) & (step[1:] > 300)]
h['nosig'] = nosig | stale_jump; h['frozen'] = frozen

# facts of the detour
off = h[h.d > 150]
off_from, off_to = off.t.min(), off.t.max()
gap_row = h[(h.nosig) & (h.t <= off_from + 1)].iloc[-1]
gap_to = gap_row.t; gap_from = h[h.t < gap_to].t.max()
back = h[(h.t > off_to) & (h.d < 60)].iloc[0]
# the position frozen inside the detour (from the end of the no-signal gap to the return): the longest run of
# identical fixes
fr_from = fr_to = None; best = 0
xs, ys, ts = h.x.values, h.y.values, h.t.values
i = int(np.searchsorted(ts, gap_to))
while i < len(h) and ts[i] <= back.t:
    j = i
    while j + 1 < len(h) and math.hypot(xs[j + 1] - xs[i], ys[j + 1] - ys[i]) < 3: j += 1
    if ts[j] - ts[i] > best: best = ts[j] - ts[i]; fr_from, fr_to = ts[i], ts[j]
    i = j + 1
in_off = h[(h.t >= off_from) & (h.t <= off_to)]
urbs_fora, urbs_n = int(in_off.fora.sum()), int(len(in_off))
max_d = float(off.d.max()); far = off.loc[off.d.idxmax()]
log(f'no signal {hm(gap_from)}..{hm(gap_to)} ({(gap_to - gap_from) / 60:.1f} min); off route {hm(off_from)}..{hm(off_to)}, max {max_d:.0f} m; '
    f'URBS FORA {urbs_fora}/{urbs_n}; frozen {hm(fr_from)}..{hm(fr_to)} ({(fr_to - fr_from) / 60:.1f} min); back on a route {hm(back.t)} ({back.SENT})')

# the trip in the TCC's event log: the passage time of each stop (V8 = the trip towards Terminal Oficinas)
ev = pd.read_csv(f'{R}/dados_processados/event_log_{LINE}_2026-10-03_2026-10-09.csv')
ev['ts'] = pd.to_datetime(ev['time:timestamp'], format='mixed')
trip = ev[(ev['org:resource'] == HERO) & (ev.ts.dt.strftime('%Y-%m-%d') == DAY) & (ev.ts.dt.hour >= 11) & (ev.ts.dt.hour <= 12)]
case = trip.groupby('case:concept:name').ts.min().sort_values().index[-1]
trip = trip[trip['case:concept:name'] == case]
passage = {int(r.stop_seq): (r.ts - pd.Timestamp(DAY)).total_seconds() for r in trip.itertuples()}
last_logged = max(passage)
log('event log case', case, 'stops', len(passage), 'last', last_logged)
# when the GPS shows the bus passing each stop of the IDA route, even between two fixes: every fix near the route
# (150 m) gets its distance along the route, matched forwards only and never going back. A stop between two
# consecutive fixes that are both on the route (10 min at most between them: the normal gaps of the GPS; no jump of
# over 500 m faster than 20 m/s), gets the time interpolated between them; a stop with a fix within 60 m
# is passed at that fix. A stop jumped over by a stretch off the route, or by a jump out of a stale position, gets
# no passage. Stop 1 (the terminal where the trip starts) takes the trip's start from the event log.
seg_a, seg_b = route_ida[:-1], route_ida[1:]
seg_len = np.hypot(*(seg_b - seg_a).T); seg_s0 = np.r_[0, np.cumsum(seg_len)[:-1]]
def along(px, py, s_min, s_max):
    v = seg_b - seg_a; L = (v * v).sum(1) + 1e-9
    t = np.clip(((px - seg_a[:, 0]) * v[:, 0] + (py - seg_a[:, 1]) * v[:, 1]) / L, 0, 1)
    d = np.hypot(seg_a[:, 0] + t * v[:, 0] - px, seg_a[:, 1] + t * v[:, 1] - py)
    s = seg_s0 + t * seg_len
    d[(s < s_min) | (s > s_max)] = np.inf
    k = int(np.argmin(d)); return float(s[k]), float(d[k])
stop_s, s_prev = {}, 0.0
for st in ida.itertuples():
    s_prev, _ = along(st.x, st.y, s_prev - 50, s_prev + 3000); stop_s[int(st.seq)] = s_prev
fix_s, s_prev = {}, 0.0  # fix time -> metres along the route (fixes of the trip on the route only)
for r in h[(h.t >= passage[1] - 60) & (h.t <= back.t)].itertuples():
    s, d = along(r.x, r.y, s_prev - 200, s_prev + 4000)
    if d <= 150: s_prev = max(s_prev, s); fix_s[r.t] = s_prev
pass_t = {1: round(passage[1])}
# a repeated position carries no news (and after a gap it is stale): pairs are made of the first fix of each position
trip_rows = [r for r in h[(h.t >= passage[1] - 60) & (h.t <= back.t)].itertuples() if not r.frozen]
for a, b in zip(trip_rows, trip_rows[1:]):
    sa, sb = fix_s.get(a.t), fix_s.get(b.t)
    if sa is None or sb is None or sb <= sa or b.t - a.t > 600 or (sb - sa > 500 and (sb - sa) / (b.t - a.t) > 20): continue
    for q, sq in stop_s.items():
        if q not in pass_t and sa < sq <= sb: pass_t[q] = round(a.t + (sq - sa) / (sb - sa) * (b.t - a.t))
for r in trip_rows:
    for st in ida.itertuples():
        if int(st.seq) not in pass_t and math.hypot(r.x - st.x, r.y - st.y) <= 60: pass_t[int(st.seq)] = round(r.t)
seqs = list(ida.seq)
no_pass = [q for q in seqs if q > last_logged and q not in pass_t]
log('stops with a passage', len(pass_t), 'of', len(seqs), '; none:', [q for q in seqs if q not in pass_t])
# cross-check: those stops have no fix within 150 m either, from the last logged passage to the return
win = h[(h.t >= passage[last_logged]) & (h.t <= back.t)]
log('  no fix within 150 m of them:', all(np.hypot(win.x - ida.set_index('seq').x[q], win.y - ida.set_index('seq').y[q]).min() > 150 for q in no_pass))
term = ida.iloc[-1]
term_dmin = float(np.hypot(h.x - term.x, h.y - term.y).min())

# ---------- the method, on the same trip (steps 6-8): map matching, a time for each stop, the week's mean times ----------
# The TCC's own code does the work (imported read only from ~/GIT/tcc-urbs): HMM map matching onto the route's shape,
# then PCHIP stop times; a stop with no fix within 100 m is "interpolated", one with none within 150 m is left out.
# It runs here on this trip's fixes with the GPS fix time (REFRESH), the map's clock: the TCC's event log uses the
# collector's request time, which runs about a minute behind it.
sys.path.insert(0, '/home/arosisca/GIT/tcc-urbs')
from src.etl.trajectory import TrajectoryReconstructor as TR  # noqa: E402
num = lambda d: d.assign(LAT=d.LAT.map(f), LON=d.LON.map(f))
st_num, sh_num = num(stops).assign(SEQ=stops.SEQ.astype(int)), num(shape)
tdf = h[(h.t >= passage[1] - 60) & (h.t <= gap_from) & (h.SENT == 'IDA')].copy()
tdf['ts'] = pd.Timestamp(DAY) + pd.to_timedelta(tdf.t, unit='s')
tdf['LAT'], tdf['LON'] = tdf.LAT.map(f), tdf.LON.map(f)
evr = TR.match_trip(tdf, {'pontos': st_num, 'shape': sh_num}, line_code=LINE)
tcc_t = {int(r.stop_seq): ((r.timestamp - pd.Timestamp(DAY)).total_seconds(), bool(r.interpolated), float(r.distance)) for r in evr.itertuples()}
log('TCC reconstruction on the map clock:', len(tcc_t), 'stops,', sum(v[1] for v in tcc_t.values()), 'interpolated')
# the fixes the HMM matches (a repeated position carries no news), each to a point of the route's shape
shp = sh_num[sh_num.SHP == ida_shp]
shx, shy = proj(shp.LON.values, shp.LAT.values)
mv = tdf[np.r_[True, np.hypot(np.diff(tdf.x.values), np.diff(tdf.y.values)) >= 3]]
hmm = TR.map_gps_to_shape_hmm(mv.LAT.values, mv.LON.values, shp.LAT.values, shp.LON.values)
# the stretch shown in steps 6-7, chosen by eye: 12h19 to 12h26, where the route bends (the straight lines between
# fixes cut the bend) and its five stops mix times with a fix nearby and estimated ones
W0, W1 = 12 * 3600 + 19 * 60, 12 * 3600 + 26 * 60
win = [(r, int(k)) for r, k in zip(mv.itertuples(), hmm) if W0 <= r.t <= W1]
k0, k1 = min(k for _, k in win), max(k for _, k in win)
stop_k = TR.map_gps_to_shape(ida.LAT.map(f).values, ida.LON.map(f).values, shp.LAT.values, shp.LON.values)
win_stops = [int(q) for q, k in zip(ida.seq, stop_k) if k0 < k < k1]
assert all(q in tcc_t for q in win_stops), win_stops
mm_xy = [[r.x, r.y] for r, _ in win] + [[shx[k], shy[k]] for _, k in win] + [[ida.set_index('seq').x[q], ida.set_index('seq').y[q]] for q in win_stops]
log('map matching stretch: fixes', len(win), 'stops', win_stops, 'times', [(q, hm(tcc_t[q][0]), 'est' if tcc_t[q][1] else 'obs') for q in win_stops])

# the week (03-09/10) of line 050 in the same direction, from the TCC's event log: the mean time of each stretch
# between two stops, the way the TCC's performance view takes it (directly-follows between stops with a fix nearby;
# only stretches between consecutive stops here), and the whole run from stop 1 to stop 41
wk = ev[ev.gps_direction == 'IDA'].copy()
wk['interpolated'] = wk.interpolated.astype(str).str.lower().isin(['true', '1'])
pairs = []
for _, g in wk[~wk.interpolated].sort_values(['case:concept:name', 'ts']).groupby('case:concept:name'):
    s_, t_ = g.stop_seq.values, g.ts.values
    pairs += [(int(a), int(b), (tb - ta) / np.timedelta64(1, 's')) for a, b, ta, tb in zip(s_[:-1], s_[1:], t_[:-1], t_[1:]) if b == a + 1]
pf = pd.DataFrame(pairs, columns=['a', 'b', 'dt']).groupby('a').dt.agg(['count', 'mean'])
MIN_N = 30  # fewer trips than this: too few to give the stretch a mean
slow = pf[pf['count'] >= MIN_N]['mean'].idxmax()
ends = wk.groupby('case:concept:name').apply(lambda g: pd.Series({'a': g[g.stop_seq == 1].ts.min(), 'b': g[g.stop_seq == 41].ts.min()})).dropna()
whole = (ends.b - ends.a).dt.total_seconds()
hero_whole = passage[41] - passage[1]
log(f'week: {wk["case:concept:name"].nunique()} trips; slowest stretch {slow}->{slow + 1} {pf.loc[slow, "mean"] / 60:.2f} min '
    f'({pf.loc[slow, "count"]} trips); stop 1 -> 41 mean {whole.mean() / 60:.1f} min over {len(whole)} trips, {HERO} {hero_whole / 60:.1f} min')

# ---------- write ----------
paths = P_city + P_near
kinds = np.array([p[0] for p in paths], np.uint8)
counts = np.array([len(p[1]) for p in paths], np.uint16)
V = np.concatenate([np.c_[np.round(p[1] / UNIT), np.round(p[2] / UNIT)] for p in paths]).astype(np.int16)
T = np.concatenate([np.round(p[3]) for p in paths]).astype(np.uint16)
assert np.abs(np.concatenate([p[1] for p in paths])).max() / UNIT < 32767
with open(OUT_BIN, 'wb') as fo:
    fo.write(V.tobytes()); fo.write(T.tobytes()); fo.write(counts.tobytes()); fo.write(kinds.tobytes())
log('bin', OUT_BIN, sum(map(len, [V.tobytes(), T.tobytes(), counts.tobytes(), kinds.tobytes()])), 'bytes')

def box(xy, pad=0): xy = np.asarray(xy); return [round(float(v)) for v in [*(xy.min(0) - pad), *(xy.max(0) + pad)]]
city_xy = np.concatenate([np.c_[p[1], p[2]] for p in P_city])
hero_trip = h[(h.t >= passage[1]) & (h.t <= back.t + 60)]
meta = {
    'day': DAY, 'dayLabel': 'quarta, 07/10/2026', 'origin': [LON0, LAT0], 'unit': UNIT,
    'bin': {'vertices': int(len(V)), 'paths': int(len(paths))},
    'kinds': {'city': 0, 'near': 1, 'line': 2},
    'line': {'code': LINE, 'name': 'Interbairros V', 'from': 'Terminal Fazendinha', 'to': 'Terminal Oficinas'},
    'boxes': {
        'city': box(np.percentile(city_xy, [1, 99], axis=0)),
        'line': box(route_ida, 300),
        'trip': box(np.r_[hero_trip[['x', 'y']].values, route_ida], 200),
        'detour': box(h[(h.t >= gap_from) & (h.t <= back.t)][['x', 'y']].values, 400),
    },
    'route': [[round(float(x)), round(float(y))] for x, y in route_ida],
    'routeBack': [[round(float(x)), round(float(y))] for x, y in routes[[k for k in routes if k != ida_shp][0]]],
    'stops': [{'seq': int(s.seq), 'name': s.NOME.strip(), 'x': round(float(s.x)), 'y': round(float(s.y)),
               't': (round(passage[int(s.seq)]) if int(s.seq) in passage else None), 's': round(stop_s[int(s.seq)]), 'pass': pass_t.get(int(s.seq))}
              for s in ida.itertuples()],
    'hero': {
        'id': HERO,
        # x, y, t, flags (1 = URBS marked FORA DA ROTA, 2 = more than 150 m from the official route,
        # 4 = no signal since the previous fix, 8 = same position as the previous fix), metres along the IDA route
        # (-1 = off the route, or outside the trip)
        'fixes': [[round(float(r.x)), round(float(r.y)), round(float(r.t)),
                   int(r.fora) | (2 if r.d > 150 else 0) | (4 if r.nosig else 0) | (8 if r.frozen else 0),
                   round(fix_s[r.t]) if r.t in fix_s else -1] for r in h.itertuples()],
    },
    'facts': {
        'gap': [round(gap_from), round(gap_to)], 'off': [round(off_from), round(off_to)], 'maxDist': round(max_d),
        'far': [round(float(far.x)), round(float(far.y))], 'urbs': [urbs_fora, urbs_n],
        'frozen': [round(fr_from), round(fr_to)], 'back': round(float(back.t)), 'backSense': back.SENT,
        'lastLogged': last_logged, 'stopsNoPass': no_pass, 'stopsTotal': int(ida.seq.max()), 'terminalDist': round(term_dmin),
        'tripStart': round(passage[1]),
    },
    # steps 6-7: the stretch 12h19-12h26 of the trip; each fix as read and as matched onto the route ([x, y, t, mx,
    # my]); its stops with the TCC's time (seconds, map clock), whether a fix was within 100 m of them and the nearest fix (m)
    'mm': {
        'box': box(mm_xy, 140),
        'fixes': [[round(float(r.x)), round(float(r.y)), round(float(r.t)), round(float(shx[k])), round(float(shy[k]))] for r, k in win],
        'path': [[round(float(shx[k])), round(float(shy[k]))] for k in range(k0, k1 + 1)],
        'stops': [{'seq': q, 't': round(tcc_t[q][0]), 'near': not tcc_t[q][1], 'd': round(tcc_t[q][2])} for q in win_stops],
    },
    # step 8: the week's mean time of each stretch (stop a -> a + 1: [a, mean seconds, trips]), the slowest one with
    # enough trips, and the run from stop 1 to stop 41
    'perf': {
        'trips': int(wk['case:concept:name'].nunique()), 'days': '03 a 09/10', 'minN': MIN_N,
        'seg': [[int(a), round(float(r['mean'])), int(r['count'])] for a, r in pf.iterrows()],
        'slow': int(slow),
        'whole': {'mean': round(float(whole.mean()), 1), 'n': int(len(whole)), 'hero': round(float(hero_whole), 1)},
    },
}
json.dump(meta, open(OUT_JSON, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
log('json', OUT_JSON, len(json.dumps(meta)), 'chars')

# Builds the data for the TCC scrollytelling (variant G, 5 steps):
#  1) city: every bus in service at the poll nearest 06:00:00 of 06/10/2026 + a faint density raster of the day's pings
#  2-4) one trip: GA213, line 541, IDA, case GA213_541_5_2026-10-06_V4 (raw pings, pings snapped to the route,
#       stops with the pipeline's passage times and kind observed / interpolated / omitted)
import csv, json, math, glob, sys
from datetime import datetime
import numpy as np
from PIL import Image, ImageFilter

D = '/home/arosisca/GIT/tcc-urbs/data'
OUT_JSON = '/home/arosisca/GIT/portfolio-site/src/components/prototype/story541.json'
OUT_IMG = '/home/arosisca/GIT/portfolio-site/public/projetos/tcc/'
W, H = 640, 400
CASE = 'GA213_541_5_2026-10-06_V4'
VEH = 'GA213'

lat0 = -25.47
cx = math.cos(math.radians(lat0))
def proj(lon, lat):  # metres east/south of (lon0, lat0)
    return (lon + 49.27) * 111320 * cx, (lat0 - lat) * 110540

def f(s): return float(s.replace(',', '.'))

# ---------- city frame ----------
rows = []
for h in range(5, 10):
    with open(f'{D}/dados_em_tempo_real_2026/2026-10-06/2026-10-06_{h:02d}-00.csv', newline='') as fh:
        for r in csv.DictReader(fh):
            if r['CODIGOLINHA'] == 'REC': continue
            try: rows.append((f(r['LON']), f(r['LAT'])))
            except ValueError: pass
pts = np.array([proj(*p) for p in rows])
lo, hi = np.percentile(pts, 0.5, axis=0), np.percentile(pts, 99.5, axis=0)
# city frame: fit the 99% extent into W x H (16:10) with a margin
span_x, span_y = hi[0] - lo[0], hi[1] - lo[1]
s_city = min(W * 0.94 / span_x, H * 0.94 / span_y)
ox = (lo[0] + hi[0]) / 2 - W / 2 / s_city
oy = (lo[1] + hi[1]) / 2 - H / 2 / s_city
def city(lon, lat):
    x, y = proj(lon, lat); return (x - ox) * s_city, (y - oy) * s_city
print('city scale px/km', s_city * 1000, 'pings', len(pts), file=sys.stderr)

def raster(points_xy, scale_img, w, h, path, blur, gamma, alpha_max):
    img = np.zeros((h, w))
    xi = (points_xy[:, 0] * scale_img).astype(int); yi = (points_xy[:, 1] * scale_img).astype(int)
    ok = (xi >= 0) & (xi < w) & (yi >= 0) & (yi < h)
    np.add.at(img, (yi[ok], xi[ok]), 1)
    img = np.log1p(img); img = img / np.percentile(img[img > 0], 99.5); img = np.clip(img, 0, 1) ** gamma
    a = Image.fromarray((img * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(blur))
    a = a.point(lambda v: int(v * alpha_max))
    rgba = Image.new('RGBA', (w, h), (140, 140, 150, 0)); rgba.putalpha(a)
    rgba.save(path, 'WEBP', quality=82, method=6)

cxy = np.array([city(*p) for p in rows])
raster(cxy, 2, W * 2, H * 2, OUT_IMG + 'story-city.webp', 0.6, 0.8, 200)

# the instant: poll nearest 06:00:00
with open(f'{D}/dados_em_tempo_real_2026/2026-10-06/2026-10-06_06-00.csv', newline='') as fh:
    polls = {}
    for r in csv.DictReader(fh):
        polls.setdefault(r['request_timestamp'], []).append(r)
t0 = datetime(2026, 10, 6, 6, 0, 0)
key = min(polls, key=lambda k: abs((datetime.fromisoformat(k) - t0).total_seconds()))
inst, seen = [], set()
for r in polls[key]:
    if r['CODIGOLINHA'] == 'REC' or r['COD'] in seen: continue
    seen.add(r['COD'])
    x, y = city(f(r['LON']), f(r['LAT']))
    if 0 <= x <= W and 0 <= y <= H: inst.append([round(x, 1), round(y, 1), 1 if r['COD'] == VEH else 0])
print('instant', key, 'buses', len(inst), 'ours', sum(i[2] for i in inst), file=sys.stderr)

# ---------- trip ----------
ev = [r for r in csv.DictReader(open(f'{D}/dados_processados/event_log_541_2026-10-03_2026-10-09.csv', newline='')) if r['case:concept:name'] == CASE]
pontos = json.load(open(f'{D}/static_cache/541_pontos.json'))
ida = sorted([p for p in pontos if p['SENTIDO'].startswith('Terminal')], key=lambda p: int(p['SEQ']))
passed = {int(r['stop_seq']): r for r in ev}
t_first = min(datetime.fromisoformat(r['time:timestamp'][:19]) for r in ev)
t_last = max(datetime.fromisoformat(r['time:timestamp'][:19]) for r in ev)

# the trip's readings: this vehicle, direction IDA, polls 05:58–06:14, consecutive duplicates (same position) dropped
raw, last = [], None
for h in (5, 6):
    with open(f'{D}/dados_em_tempo_real_2026/2026-10-06/2026-10-06_{h:02d}-00.csv', newline='') as fh:
        for r in csv.DictReader(fh):
            if r['COD'] != VEH or r['SENT'] != 'IDA': continue
            t = datetime.fromisoformat(r['request_timestamp'][:19])
            if not (datetime(2026, 10, 6, 5, 58) <= t <= datetime(2026, 10, 6, 6, 14)): continue
            pos = (f(r['LON']), f(r['LAT']))
            if pos == last: continue
            last = pos; raw.append((t, *pos))
raw.sort()
print('trip raw readings', len(raw), raw[0][0], raw[-1][0], file=sys.stderr)

# route shape for IDA: the SHP whose points are closest to the IDA stops
shape = json.load(open(f'{D}/static_cache/541_shape.json'))
def shp_pts(code): return np.array([proj(f(p['LON']), f(p['LAT'])) for p in shape if p['SHP'] == code])
stops_m = np.array([proj(f(p['LON']), f(p['LAT'])) for p in ida])
best = min({p['SHP'] for p in shape}, key=lambda c: np.mean([np.min(np.hypot(*(shp_pts(c) - s).T)) for s in stops_m]))
route = shp_pts(best)
# orient: start nearest stop 1
if np.hypot(*(route[0] - stops_m[0])) > np.hypot(*(route[-1] - stops_m[0])): route = route[::-1]
print('shape', best, len(route), file=sys.stderr)

# trip frame: bbox of route + raw readings, 16:10, margin
allm = np.vstack([route, [proj(lon, lat) for _, lon, lat in raw]])
tlo, thi = allm.min(axis=0), allm.max(axis=0)
s_trip = min(W * 0.86 / (thi[0] - tlo[0]), H * 0.84 / (thi[1] - tlo[1]))
tox = (tlo[0] + thi[0]) / 2 - W / 2 / s_trip
toy = (tlo[1] + thi[1]) / 2 - H / 2 / s_trip
def trip(m): return ((m[0] - tox) * s_trip, (m[1] - toy) * s_trip)
print('trip scale px/km', s_trip * 1000, file=sys.stderr)

# snap: project each reading onto the route polyline, keeping along-route distance non-decreasing
seg_a, seg_b = route[:-1], route[1:]
seg_len = np.hypot(*(seg_b - seg_a).T); cum = np.concatenate([[0], np.cumsum(seg_len)])
def snap(m, min_s):
    d = seg_b - seg_a
    tt = np.clip(np.einsum('ij,ij->i', m - seg_a, d) / np.maximum(seg_len ** 2, 1e-9), 0, 1)
    p = seg_a + d * tt[:, None]; dist = np.hypot(*(p - m).T); s = cum[:-1] + tt * seg_len
    dist = np.where(s + 1 < min_s, np.inf, dist)
    i = int(np.argmin(dist)); return p[i], s[i]
snapped, smin = [], 0
for _, lon, lat in raw:
    p, smin = snap(np.array(proj(lon, lat)), smin); snapped.append(p)

def r1(v): return round(float(v), 1)
route_px = [trip(m) for m in route]
path = 'M' + ' L'.join(f'{r1(x)},{r1(y)}' for x, y in route_px)
length_px = float(np.sum(np.hypot(*np.diff(np.array(route_px), axis=0).T)))
readings = []
for (t, lon, lat), sp in zip(raw, snapped):
    rx, ry = trip(proj(lon, lat)); sx, sy = trip(sp)
    readings.append([r1(rx), r1(ry), r1(sx - rx), r1(sy - ry), t.strftime('%H:%M:%S')])
stops = []
for p, m in zip(ida, stops_m):
    seq = int(p['SEQ']); e = passed.get(seq)
    kind = 'omit' if e is None else ('est' if e['interpolated'] == 'True' else 'obs')
    t = None if e is None else datetime.fromisoformat(e['time:timestamp'][:19]).strftime('%H:%M')
    x, y = trip(m); stops.append([r1(x), r1(y), seq, kind, t, p['NOME'].split(' - ')[0]])

# the trip frame's rectangle inside the city frame -> zoom for step 2
c0 = np.array([tox, toy]); c1 = c0 + np.array([W, H]) / s_trip
zx, zy = (c0[0] - ox) * s_city, (c0[1] - oy) * s_city
zw = (c1[0] - c0[0]) * s_city
# trip background: the day's pings around the trip, in the trip frame
txy = np.array([trip(proj(*p)) for p in rows])
raster(txy, 2, W * 2, H * 2, OUT_IMG + 'story-trip.webp', 1.2, 0.7, 150)

out = dict(W=W, H=H, poll=key[:19], inst=inst, zoom=[r1(zx), r1(zy), round(float(zw), 3)],
           path=path, len=round(length_px), readings=readings, stops=stops,
           first=t_first.strftime('%H:%M'), last=t_last.strftime('%H:%M'),
           counts={k: sum(1 for s in stops if s[3] == k) for k in ('obs', 'est', 'omit')},
           mPerPx=round(1 / s_trip, 2))
json.dump(out, open(OUT_JSON, 'w'), separators=(',', ':'), ensure_ascii=False)
print(json.dumps({k: out[k] for k in ('poll', 'zoom', 'len', 'first', 'last', 'counts', 'mPerPx')}), len(inst), len(readings), file=sys.stderr)

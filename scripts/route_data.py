"""Tạo mạng đường để chỉ đường ngay trong trình duyệt. Dùng chung khu và bản phát hành với map_data.py.

Chạy:  python scripts/route_data.py [bản phát hành]
Kết quả: web/public/map/<khu>-duong.json
  names: tên đường; nodes: [kinh độ, vĩ độ, ...] nhân 1e5, ghi hiệu số
  edges: mỗi dòng [nút đầu, nút cuối, mét, hạng, tên, một chiều, dx1, dy1, ...]
"""
import json, math
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from shapely import from_wkb
from map_data import AREAS, OUT, fetch, name

# Hạng: 0 đường lớn, 1 đường thường, 2 hẻm và đường nội bộ, 3 chỉ đi bộ
CLASS = {'motorway': 0, 'trunk': 0, 'primary': 0, 'secondary': 0, 'tertiary': 0, 'residential': 1, 'unclassified': 1, 'living_street': 2, 'service': 2, 'track': 2, 'unknown': 2, 'pedestrian': 3, 'footway': 3, 'path': 3, 'steps': 3}
q = lambda v: round(v * 1e5)

def oneway(rules):
    """1: chỉ đi xuôi, -1: chỉ đi ngược, 0: hai chiều. Bỏ qua luật riêng cho từng loại xe hay từng đoạn."""
    for r in rules or []:
        w = r['when'] or {}
        if r['access_type'] == 'denied' and w.get('heading') and not any(w.get(k) for k in ('mode', 'using', 'during', 'recognized', 'vehicle')) and not r['between']: return 1 if w['heading'] == 'backward' else -1
    return 0

def build(a):
    ids, pts, raw, names, link = {}, [], [], {'': 0}, defaultdict(set)
    for r in fetch(a, 'transportation', 'segment', ['id', 'geometry', 'subtype', 'class', 'names', 'connectors', 'access_restrictions'], '2'):
        if r['subtype'] != 'road' or r['class'] not in CLASS: continue
        co = list(from_wkb(r['geometry']).coords); m = [0.0]
        for (x0, y0), (x1, y1) in zip(co, co[1:]): m.append(m[-1] + math.hypot((x1 - x0) * 111320 * math.cos(math.radians(y0)), (y1 - y0) * 110540))
        if not m[-1]: continue
        def at(t):
            i = next((i for i in range(1, len(m)) if m[i] >= t), len(m) - 1); k = (t - m[i - 1]) / ((m[i] - m[i - 1]) or 1)
            return tuple(co[i - 1][j] + (co[i][j] - co[i - 1][j]) * k for j in (0, 1))
        way, n = oneway(r['access_restrictions']), names.setdefault(name(r), len(names))
        cs = sorted(r['connectors'], key=lambda c: c['at'])
        for c0, c1 in zip(cs, cs[1:]):
            t0, t1 = c0['at'] * m[-1], c1['at'] * m[-1]
            if t1 - t0 < .05: continue
            for c, t in ((c0, t0), (c1, t1)):
                if c['connector_id'] not in ids: p = at(t); ids[c['connector_id']] = len(pts); pts.append((q(p[0]), q(p[1])))
            mid = [(q(x), q(y)) for (x, y), d in zip(co, m) if t0 + 1 < d < t1 - 1]
            u, v = ids[c0['connector_id']], ids[c1['connector_id']]
            if way < 0: u, v, mid = v, u, mid[::-1]
            raw.append((u, v, round(t1 - t0), CLASS[r['class']], n, abs(way), mid)); link[u].add(v); link[v].add(u)
    # Chỉ giữ mảng đường lớn nhất, để điểm đi và điểm đến luôn nối được với nhau
    left, best = set(link), set()
    while left:
        stack, part = [left.pop()], set()
        while stack:
            x = stack.pop(); part.add(x); nx = link[x] & left; left -= nx; stack += nx
        if len(part) > len(best): best = part
    order = sorted(best, key=lambda i: (pts[i][0] // 200, pts[i][1])); new = {o: i for i, o in enumerate(order)}
    nodes, px, py = [], 0, 0
    for o in order: x, y = pts[o]; nodes += [x - px, y - py]; px, py = x, y
    used, edges = {}, []
    for u, v, d, c, n, w, mid in raw:
        if u not in new: continue
        e = [new[u], new[v], d, c, used.setdefault(n, len(used)), w]; x, y = pts[u]
        for mx, my in mid: e += [mx - x, my - y]; x, y = mx, my
        edges.append(e)
    inv = {i: s for s, i in names.items()}
    open(f'{OUT}/{a}-duong.json', 'w').write('{"names":%s,\n"nodes":%s,\n"edges":[\n%s\n]}' % (json.dumps([inv[n] for n in used], ensure_ascii=False, separators=(',', ':')), json.dumps(nodes, separators=(',', ':')), ',\n'.join(json.dumps(e, separators=(',', ':')) for e in edges)))
    return a, len(order), len(pts), len(edges), sum(e[5] for e in edges)

if __name__ == '__main__':
    with ProcessPoolExecutor(2) as p:
        for r in p.map(build, AREAS): print(*r, flush=True)

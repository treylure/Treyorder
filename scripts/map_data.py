"""Tạo dữ liệu bản đồ từ Overture Maps (dữ liệu mở): quán thật, đường, sông, công viên.

Chạy:  pip install pyarrow shapely && python scripts/map_data.py [bản phát hành, ví dụ 2026-12-16.0]
Kết quả: web/public/map/<khu>.json (quán, điểm đến) và <khu>-nen.json (nền bản đồ).
Mã quán là mã GERS, giữ nguyên qua các lần cập nhật nên đánh giá và chủ quán không bị lạc.
"""
import json, os, re, sys, unicodedata
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.parquet as pq
from shapely import from_wkb, box, set_precision
from shapely.geometry import mapping
from shapely.ops import linemerge, unary_union

RELEASE = sys.argv[1] if len(sys.argv) > 1 else '2026-12-16.0'
CACHE = os.environ.get('MAP_CACHE')
OUT = os.path.join(os.path.dirname(__file__), '../web/public/map')
AREAS = {'hcm': (106.64, 10.74, 106.72, 10.81), 'hn': (105.80, 20.995, 105.872, 21.06), 'dn': (108.185, 16.03, 108.255, 16.095), 'ha': (108.29, 15.862, 108.36, 15.915), 'dl': (108.42, 11.92, 108.475, 11.97),
         'hue': (107.55, 16.445, 107.615, 16.495), 'nt': (109.17, 12.22, 109.215, 12.285), 'ct': (105.755, 10.01, 105.8, 10.06), 'hp': (106.665, 20.835, 106.72, 20.875), 'vt': (107.065, 10.325, 107.115, 10.385),
         'hl': (107.03, 20.935, 107.105, 20.97), 'nb': (105.95, 20.23, 105.995, 20.275), 'sp': (103.825, 22.32, 103.86, 22.35), 'vi': (105.66, 18.65, 105.715, 18.7), 'qn': (109.185, 13.74, 109.245, 13.8), 'bmt': (108.02, 12.65, 108.075, 12.71), 'pt': (108.08, 10.91, 108.135, 10.95), 'pq': (103.94, 10.185, 103.99, 10.235)}
ONLY = os.environ.get('MAP_ONLY', ' '.join(AREAS)).split()
CAP = 4500

def fetch(area, theme, typ, cols, tag=''):
    cached = CACHE and f'{CACHE}/{area}-{typ}{tag}.parquet'
    if cached and os.path.exists(cached): return pq.read_table(cached, columns=cols).to_pylist()
    opt = {}
    if os.environ.get('HTTPS_PROXY'):
        u = urlparse(os.environ['HTTPS_PROXY']); opt['proxy_options'] = {'scheme': u.scheme, 'host': u.hostname, 'port': u.port}
    if os.environ.get('SSL_CERT_FILE'): opt['tls_ca_file_path'] = os.environ['SSL_CERT_FILE']
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', **opt)
    x0, y0, x1, y1 = AREAS[area]; b = lambda k: pc.field('bbox', k)
    d = ds.dataset(f'overturemaps-us-west-2/release/{RELEASE}/theme={theme}/type={typ}/', filesystem=s3, format='parquet')
    t = d.to_table(columns=cols, filter=(b('xmin') < x1) & (b('xmax') > x0) & (b('ymin') < y1) & (b('ymax') > y0))
    if cached: pq.write_table(t, cached)
    return t.to_pylist()

# (đoạn trong cây phân loại, nhóm, tên hiển thị); dòng nào khớp trước thì dùng
KIND = [
    ('coffee_shop', 'cafe', 'Cà phê'), ('cafe', 'cafe', 'Cà phê'), ('tea_room', 'cafe', 'Trà'), ('bubble_tea_shop', 'cafe', 'Trà sữa'), ('smoothie_juice_bar', 'cafe', 'Nước ép, sinh tố'),
    ('dessert_shop', 'cafe', 'Chè, bánh ngọt'), ('bakery', 'cafe', 'Tiệm bánh'), ('candy_store', 'cafe', 'Kẹo, bánh'),
    ('vietnamese_restaurant', 'food', 'Món Việt'), ('japanese_restaurant', 'food', 'Món Nhật'), ('korean_restaurant', 'food', 'Món Hàn'), ('chinese_restaurant', 'food', 'Món Hoa'), ('thai_restaurant', 'food', 'Món Thái'),
    ('seafood_restaurant', 'food', 'Hải sản'), ('barbecue_restaurant', 'food', 'Đồ nướng'), ('vegetarian_restaurant', 'food', 'Món chay'), ('vegan_restaurant', 'food', 'Món chay'), ('italian_restaurant', 'food', 'Món Ý'), ('indian_restaurant', 'food', 'Món Ấn'),
    ('buffet_restaurant', 'food', 'Buffet'), ('fast_food_restaurant', 'food', 'Đồ ăn nhanh'), ('sandwich_shop', 'food', 'Bánh mì'), ('diner', 'food', 'Quán ăn'), ('food_truck_stand', 'food', 'Xe đồ ăn'), ('restaurant', 'food', 'Nhà hàng, quán ăn'), ('casual_eatery', 'food', 'Quán ăn'),
    ('clothing_store', 'fashion', 'Quần áo'), ('shoe_store', 'fashion', 'Giày dép'), ('jewelry_store', 'fashion', 'Trang sức'), ('fashion_accessories_store', 'fashion', 'Phụ kiện'), ('eyewear_store', 'fashion', 'Mắt kính'), ('luggage_store', 'fashion', 'Túi, vali'), ('fashion_and_apparel_store', 'fashion', 'Thời trang'),
    ('grocery_store', 'shop', 'Tạp hoá, thực phẩm'), ('convenience_store', 'shop', 'Cửa hàng tiện lợi'), ('specialty_foods_store', 'shop', 'Đặc sản'), ('health_food_store', 'shop', 'Thực phẩm sạch'), ('flowers_and_gifts_store', 'shop', 'Hoa, quà tặng'),
    ('arts_crafts_and_hobby_store', 'shop', 'Đồ thủ công'), ('books_music_and_video_store', 'shop', 'Sách, băng đĩa'), ('toys_and_games_store', 'shop', 'Đồ chơi'), ('hardware_home_and_garden_store', 'shop', 'Đồ gia dụng'), ('animal_and_pet_store', 'shop', 'Đồ thú cưng'), ('sporting_goods_store', 'shop', 'Đồ thể thao'),
]
GO = {'shopping_mall': 'Trung tâm mua sắm', 'public_market': 'Chợ', 'farmers_market': 'Chợ', 'flea_market': 'Chợ', 'museum': 'Bảo tàng', 'monument': 'Di tích', 'historic_site': 'Di tích', 'buddhist_place_of_worship': 'Chùa', 'christian_place_of_worship': 'Nhà thờ', 'train_station': 'Nhà ga', 'bus_station': 'Bến xe', 'park': 'Công viên', 'college_university': 'Trường đại học'}
# Điểm đến quen thuộc, nhận theo tên
SPOT = re.compile(r'^(Chợ|Nhà thờ|Chùa|Dinh|Bảo tàng|Ga|Bến xe|Công viên|Nhà hát|Bưu điện|Hồ|Cầu|Phố đi bộ|Phố cổ|Đền|Văn Miếu|Lăng|Đại học|Bệnh viện|Bãi biển|Hội quán|Quảng trường|Hoàng thành|Thảo cầm viên|Sân vận động) ')
SPOT_NO = re.compile(r'online|giá|shop|sỉ|hải sản|quán|cafe|coffee|đêm hội|khoa |phòng|clb|đoàn|hội sinh|nhà thuốc|đầu mối|cũ|xe máy|\d|[@,–-]', re.I)
JUNK = re.compile(r'https?:|www\.|\.com|\.vn\b|tuyển|cần thuê|cho thuê|sang nhượng|thanh lý|đã đóng|closed|hội những|review|nhân viên|nhan vien|hotel|khách sạn|homestay|[|★☆✅🔥]|\d{8,}', re.I)
RANK = {'motorway': 0, 'trunk': 0, 'primary': 1, 'secondary': 2, 'tertiary': 3, 'residential': 4, 'unclassified': 4, 'living_street': 5, 'pedestrian': 5}
nfc = lambda s: unicodedata.normalize('NFC', re.sub(r'\s+', ' ', s or '')).strip()
plain = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower().replace('đ', 'd')).encode('ascii', 'ignore').decode())
name = lambda r: nfc((r['names'] or {}).get('primary'))

def phone(l):
    for p in l or []:
        p = re.sub(r'\D', '', p); p = '0' + p[2:] if p.startswith('84') else p
        if re.fullmatch(r'0\d{9,10}|1[89]00\d{4,6}', p): return p
    return ''

def build(a):
    x0, y0, x1, y1 = AREAS[a]; frame = box(x0, y0, x1, y1)
    with ThreadPoolExecutor(3) as t:
        pl, wa, lu, se, di, inf = t.map(lambda q: fetch(a, *q), [
            ('places', 'place', ['id', 'geometry', 'confidence', 'websites', 'socials', 'phones', 'addresses', 'names', 'operating_status', 'taxonomy']),
            ('base', 'water', ['geometry', 'subtype', 'names', 'class']), ('base', 'land_use', ['geometry', 'subtype', 'names', 'class']),
            ('transportation', 'segment', ['geometry', 'subtype', 'class', 'names']), ('divisions', 'division', ['geometry', 'subtype', 'names']), ('base', 'infrastructure', ['geometry', 'subtype', 'names', 'class'])])
    rows, go, seen, spots = [], [], set(), set()
    for r in sorted(pl, key=lambda r: -(r['confidence'] or 0)):
        n, h = name(r), (r['taxonomy'] or {}).get('hierarchy') or []
        if not 3 <= len(n) <= 44 or JUNK.search(n) or (r['operating_status'] or 'open') != 'open': continue
        ad = (r['addresses'] or [{}])[0]; street = nfc(ad.get('freeform')); p = from_wkb(r['geometry']); pos = [round(p.x, 5), round(p.y, 5)]
        key = (plain(n), round(p.x, 3), round(p.y, 3))
        if key in seen or not plain(n): continue
        g = next((GO[k] for k in reversed(h) if k in GO), None)
        # Chợ, chùa, hồ... lấy từ OpenStreetMap ở dưới: vị trí các trang này tự khai hay lệch cả cây số
        if SPOT.match(n): continue
        if g and (r['confidence'] or 0) > .9 and len(go) < 700: go.append([n, g, *pos]); seen.add(key); continue
        k = next((k for k in KIND if k[0] in h), None); tel = phone(r['phones'])
        if not k or not tel or (r['confidence'] or 0) < .9 or len(rows) >= CAP or not re.search(r'\d', street) or len(street) > 80: continue
        seen.add(key)
        loc = nfc(ad.get('locality')); street = re.sub(r'(,\s*(Việt Nam|Vietnam|VN|\d{5,6}))+$', '', street)
        fb = next((s for s in r['socials'] or [] if s.startswith('https://www.facebook.com/')), ''); web = next((w for w in r['websites'] or [] if w.startswith('http') and len(w) < 90 and 'facebook' not in w), '')
        rows.append([r['id'], n, k[1], k[2], street, '' if plain(loc) in plain(street) else loc, tel, web, fb.removeprefix('https://www.facebook.com/'), *pos])
    roads = defaultdict(list)
    for r in se:
        if r['subtype'] == 'road' and r['class'] in RANK: roads[(RANK[r['class']], name(r))].append(from_wkb(r['geometry']).intersection(frame))
    feats, streets = [], {}
    def feat(g, **p):
        g = set_precision(g.simplify(.00002), .00001)
        if not g.is_empty: feats.append({'type': 'Feature', 'properties': p, 'geometry': mapping(g)})
    for r, typ in [(r, 'nuoc') for r in wa] + [(r, 'cay') for r in lu if r['subtype'] in ('park', 'golf', 'horticulture', 'recreation', 'protected') or r['class'] in ('grass', 'garden', 'forest')]:
        g = from_wkb(r['geometry']).intersection(frame)
        if g.geom_type.endswith('Polygon') and g.area > 2e-8: feat(g, t=typ, **({'n': name(r)} if name(r) and g.area > 3e-7 else {}))
        elif typ == 'nuoc' and g.geom_type.endswith('LineString'): feat(g, t='kenh')
    for (rank, n), l in sorted(roads.items(), key=lambda x: -x[0][0]):
        g = unary_union([x for x in l if not x.is_empty])
        if g.is_empty: continue
        if g.geom_type == 'MultiLineString': g = linemerge(g)
        feat(g, t='duong', r=rank, **({'n': n} if n else {}))
        if n and rank < 5 and g.length > .002 and re.search(r'\D{3}', n):
            c = g.interpolate(.5, normalized=True)
            if n not in streets or streets[n][0] < g.length: streets[n] = (g.length, [n, 'Đường', round(c.x, 5), round(c.y, 5)])
    # Bến xe buýt xếp cuối: chỉ dùng khi nơi đó không có tên ở lớp nào khác
    for r in wa + lu + sorted(inf, key=lambda r: r['subtype'] == 'transit'):
        n = name(r); c = from_wkb(r['geometry']).intersection(frame).representative_point()
        if SPOT.match(n) and not SPOT_NO.search(n) and plain(n) not in spots and not c.is_empty: spots.add(plain(n)); go.insert(0, [n, 'Điểm đến', round(c.x, 5), round(c.y, 5)])
    names = set()
    for r in sorted(di, key=lambda r: not name(r).startswith('Phường')):
        p, n = from_wkb(r['geometry']), name(r)
        if frame.contains(p) and n and n not in names and 'Phường ' + n not in names and f'Phường {n} - Đà Lạt' not in names and r['subtype'] in ('locality', 'localadmin', 'borough', 'macrohood', 'county'):
            names.add(n); feats.append({'type': 'Feature', 'properties': {'t': 'khu', 'n': n}, 'geometry': mapping(set_precision(p, .00001))}); go.insert(0, [n, 'Khu vực', round(p.x, 5), round(p.y, 5)])
    go += [s for _, s in sorted(streets.values(), reverse=True)[:900]]
    line = lambda l: ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in l)
    open(f'{OUT}/{a}.json', 'w').write(f'{{"release":"{RELEASE}","places":[\n{line(rows)}\n],"go":[\n{line(go)}\n]}}')
    open(f'{OUT}/{a}-nen.json', 'w').write(f'{{"type":"FeatureCollection","features":[\n{line(feats)}\n]}}')
    return a, len(rows), len(go), dict(Counter(r[2] for r in rows)), len(names)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(2) as p:
        for r in p.map(build, ONLY): print(*r, flush=True)

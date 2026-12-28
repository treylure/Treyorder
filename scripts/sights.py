"""Lấy thông tin và ảnh di tích, điểm du lịch từ Wikipedia tiếng Việt và Wikimedia Commons.

Chạy:  pip install pillow && python scripts/sights.py
Kết quả: web/src/sights.json và web/public/photos/noi/*.webp. Chỉ nhận ảnh thuộc phạm vi công cộng hoặc giấy phép CC BY, CC BY-SA.
Chữ trích từ Wikipedia theo CC BY-SA 4.0, nên mỗi nơi phải giữ đường dẫn tới bài gốc.
"""
import hashlib, html, io, json, os, random, re, time, unicodedata, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps

ROOT = os.path.join(os.path.dirname(__file__), '..'); PIC = f'{ROOT}/web/public/photos/noi'
# (khu trên bản đồ hoặc '', tỉnh thành, loại, [bài Wikipedia, có thể kèm "|tên hiển thị"])
LIST = [
    ('hcm', 'TP.HCM', 'Lịch sử', ['Dinh Độc Lập', 'Địa đạo Củ Chi', 'Bảo tàng Chứng tích Chiến tranh', 'Bến Nhà Rồng', 'Bảo tàng Lịch sử Thành phố Hồ Chí Minh']),
    ('hcm', 'TP.HCM', 'Văn hoá', ['Nhà thờ chính tòa Đức Bà Sài Gòn|Nhà thờ Đức Bà', 'Bưu điện trung tâm Sài Gòn', 'Chợ Bến Thành', 'Nhà hát Thành phố Hồ Chí Minh', 'Chùa Vĩnh Nghiêm (Thành phố Hồ Chí Minh)|Chùa Vĩnh Nghiêm', 'Chùa Bà Thiên Hậu (Thành phố Hồ Chí Minh)|Chùa Bà Thiên Hậu', 'Chùa Ngọc Hoàng', 'Chợ Bình Tây', 'Tháp Bitexco|Tòa nhà Bitexco', 'Landmark 81', 'Thảo Cầm Viên Sài Gòn', 'Phố đi bộ Nguyễn Huệ', 'Bảo tàng Mỹ thuật Thành phố Hồ Chí Minh']),
    ('hn', 'Hà Nội', 'Lịch sử', ['Văn Miếu – Quốc Tử Giám', 'Hoàng thành Thăng Long', 'Lăng Chủ tịch Hồ Chí Minh', 'Nhà tù Hỏa Lò', 'Cột cờ Hà Nội', 'Cầu Long Biên', 'Ô Quan Chưởng']),
    ('hn', 'Hà Nội', 'Văn hoá', ['Hồ Hoàn Kiếm', 'Đền Ngọc Sơn', 'Chùa Một Cột', 'Chùa Trấn Quốc', 'Nhà hát Lớn Hà Nội', 'Nhà thờ Lớn Hà Nội', 'Đền Quán Thánh', 'Chợ Đồng Xuân', 'Hồ Tây', 'Khu phố cổ Hà Nội', 'Bảo tàng Dân tộc học Việt Nam', 'Quảng trường Ba Đình', 'Làng gốm Bát Tràng']),
    ('dn', 'Đà Nẵng', 'Văn hoá', ['Bảo tàng Nghệ thuật điêu khắc Chăm Đà Nẵng|Bảo tàng Điêu khắc Chăm', 'Cầu Rồng', 'Cầu sông Hàn', 'Bãi biển Mỹ Khê', 'Bán đảo Sơn Trà', 'Bà Nà', 'Nhà thờ chính tòa Đà Nẵng|Nhà thờ Con Gà', 'Ngũ Hành Sơn', 'Cầu Vàng', 'Chùa Linh Ứng']),
    ('ha', 'Hội An', 'Văn hoá', ['Phố cổ Hội An', 'Chùa Cầu', 'Hội quán Phúc Kiến', 'Cù lao Chàm', 'Rừng dừa Bảy Mẫu', 'Làng gốm Thanh Hà']),
    ('ha', 'Hội An', 'Di sản', ['Thánh địa Mỹ Sơn']),
    ('dl', 'Đà Lạt', 'Văn hoá', ['Ga Đà Lạt', 'Nhà thờ chính tòa Đà Lạt|Nhà thờ Con Gà Đà Lạt', 'Biệt thự Hằng Nga', 'Dinh Bảo Đại (Đà Lạt)|Dinh Bảo Đại', 'Chùa Linh Phước', 'Thiền viện Trúc Lâm Đà Lạt|Thiền viện Trúc Lâm', 'Nhà thờ Domaine de Marie']),
    ('hue', 'Huế', 'Di sản', ['Hoàng thành Huế', 'Chùa Thiên Mụ', 'Lăng Khải Định', 'Lăng Tự Đức', 'Lăng Minh Mạng', 'Cầu Trường Tiền', 'Chùa Từ Đàm', 'Điện Hòn Chén', 'Lăng Gia Long', 'Phá Tam Giang', 'Cung An Định']),
    ('nt', 'Nha Trang', 'Di sản', ['Tháp Po Nagar|Tháp Bà Ponagar']),
    ('nt', 'Nha Trang', 'Văn hoá', ['Nhà thờ chính tòa Nha Trang|Nhà thờ Núi', 'Chùa Long Sơn (Nha Trang)|Chùa Long Sơn', 'Viện Hải dương học', 'Hòn Chồng', 'Chợ Đầm']),
    ('ct', 'Cần Thơ', 'Văn hoá', ['Chợ nổi Cái Răng', 'Nhà cổ Bình Thủy|Nhà cổ Bình Thuỷ', 'Bến Ninh Kiều', 'Đình Bình Thủy|Đình Bình Thuỷ', 'Chùa Ông (Cần Thơ)|Chùa Ông', 'Thiền viện Trúc Lâm Phương Nam', 'Cầu Cần Thơ', 'Chùa Munirensay']),
    ('hp', 'Hải Phòng', 'Văn hoá', ['Nhà hát Lớn Hải Phòng', 'Đền Nghè', 'Chùa Dư Hàng', 'Đồ Sơn', 'Quần đảo Cát Bà|Cát Bà', 'Bảo tàng Hải Phòng', 'Đình Hàng Kênh', 'Vịnh Lan Hạ', 'Nhà thờ chính tòa Hải Phòng|Nhà thờ lớn Hải Phòng']),
    ('vt', 'Vũng Tàu', 'Văn hoá', ['Tượng Chúa Kitô Vua (Vũng Tàu)|Tượng Chúa Kitô Vua', 'Bạch Dinh', 'Hải đăng Vũng Tàu', 'Thích Ca Phật Đài', 'Niết Bàn Tịnh Xá', 'Nhà Lớn Long Sơn']),
    ('hl', 'Hạ Long', 'Di sản', ['Vịnh Hạ Long', 'Hang Sửng Sốt', 'Núi Bài Thơ', 'Cầu Bãi Cháy', 'Bảo tàng Quảng Ninh', 'Yên Tử', 'Vịnh Bái Tử Long']),
    ('nb', 'Ninh Bình', 'Di sản', ['Quần thể danh thắng Tràng An|Tràng An', 'Tam Cốc – Bích Động', 'Chùa Bái Đính', 'Nhà thờ chính tòa Phát Diệm|Nhà thờ Phát Diệm', 'Vườn quốc gia Cúc Phương', 'Chùa Bích Động']),
    ('sp', 'Sa Pa', 'Cảnh đẹp', ['Phan Xi Păng|Fansipan', 'Nhà thờ Đức Mẹ Mân Côi (Sa Pa)|Nhà thờ đá Sa Pa', 'Thác Bạc (Sa Pa)|Thác Bạc', 'Cát Cát|Bản Cát Cát', 'Đèo Ô Quy Hồ', 'Vườn quốc gia Hoàng Liên', 'Bãi đá cổ Sa Pa']),
    ('vi', 'Vinh', 'Lịch sử', ['Quảng trường Hồ Chí Minh', 'Khu di tích Kim Liên', 'Thành cổ Vinh', 'Cửa Lò', 'Đền Cuông']),
    ('qn', 'Quy Nhơn', 'Di sản', ['Tháp Đôi', 'Tháp Bánh Ít', 'Tháp Dương Long', 'Ghềnh Ráng', 'Eo Gió', 'Bảo tàng Quang Trung', 'Cầu Thị Nại', 'Thành Đồ Bàn']),
    ('bmt', 'Buôn Ma Thuột', 'Văn hoá', ['Nhà đày Buôn Ma Thuột', 'Chùa Sắc Tứ Khải Đoan', 'Thác Dray Nur', 'Hồ Lắk', 'Buôn Đôn', 'Bảo tàng Đắk Lắk', 'Nhà thờ chính tòa Buôn Ma Thuột|Nhà thờ Thánh Tâm']),
    ('pt', 'Phan Thiết', 'Cảnh đẹp', ['Mũi Né', 'Tháp Po Sah Inư', 'Hải đăng Kê Gà', 'Trường Dục Thanh', 'Bàu Trắng', 'Đảo Phú Quý', 'Tháp nước Phan Thiết']),
    ('pq', 'Phú Quốc', 'Cảnh đẹp', ['Phú Quốc|Đảo Phú Quốc', 'Nhà tù Phú Quốc', 'Dinh Cậu', 'Vườn quốc gia Phú Quốc', 'Hòn Thơm', 'Bãi Sao']),
    ('', 'Nơi khác', 'Di sản', ['Thành nhà Hồ', 'Vườn quốc gia Phong Nha – Kẻ Bàng', 'Địa đạo Vịnh Mốc', 'Núi Bà Đen', 'Đền Hùng', 'Chùa Hương', 'Cao nguyên đá Đồng Văn', 'Thác Bản Giốc', 'Cột cờ Lũng Cú', 'Hồ Ba Bể', 'Mù Cang Chải', 'Đèo Hải Vân', 'Thành cổ Quảng Trị',
        'Ghềnh Đá Đĩa', 'Tháp Po Klong Garai', 'Nhà tù Côn Đảo', 'Côn Đảo', 'Tòa Thánh Tây Ninh', 'Miếu Bà Chúa Xứ Núi Sam', 'Rừng tràm Trà Sư', 'Chùa Dơi', 'Chùa Vĩnh Tràng', 'Làng cổ Đường Lâm', 'Chùa Thầy', 'Chùa Keo', 'Phố Hiến', 'Đảo Lý Sơn', 'Đảo Cô Tô']),
]
# Ảnh đầu bài không dùng được thì chọn tay một tệp trên Commons
PICK = {'Văn Miếu – Quốc Tử Giám': 'Constellation of Literature pavilion, Temple of Literature, Hanoi, Vietnam, 20240123 0939 3103.jpg', 'Vịnh Hạ Long': 'View of sea from Titov Island, Ha Long Bay, Vietnam, 20240128 1337 3732.jpg',
        'Cầu Rồng': 'Da Nang Dragon Bridge 2020 IMG 3909.jpg', 'Chợ Bình Tây': 'Binh Tay Market, Ho Chi Minh City, Vietnam(26152580834).jpg'}
def usable(p, name, title):
    """Địa chỉ gốc, tên tệp và giấy phép của ảnh đầu bài; None nếu không dùng được"""
    if name in PICK:
        pic, path = info(PICK[name]), PICK[name].replace(' ', '_'); h = hashlib.md5(path.encode()).hexdigest()
        return pic and (f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{Q(path)}', PICK[name], pic)
    src = (p.get('originalimage') or {}).get('source', '')
    if '/commons/' not in src: print('  không có ảnh Commons:', title, p.get('type'), flush=True); return None
    base = src.split('?')[0]; base = base.replace('/thumb/', '/').rsplit('/', 1)[0] if '/thumb/' in base else base; file = urllib.parse.unquote(base.rsplit('/', 1)[1])
    if not file.lower().endswith(('jpg', 'jpeg', 'png', 'webp')) or re.search('map|bản đồ|locator|flag|logo', file, re.I): print('  không phải ảnh chụp:', title, file, flush=True); return None
    pic = info(file)
    if not pic: print('  giấy phép chưa rõ:', title, file, flush=True); return None
    return base, file, pic
def on_map(area, name):
    """Toạ độ theo tên trong dữ liệu bản đồ của thành phố"""
    try: go = json.load(open(f'{ROOT}/web/public/map/{area}.json'))['go']
    except OSError: return None
    g = next((g for g in go if slug(g[0]) == slug(name)), None); return g and {'lon': g[2], 'lat': g[3]}
OUT = os.environ.get('SIGHTS_OUT', f'{ROOT}/web/src/sights.json')
CACHE = os.environ.get('WIKI_CACHE', '/tmp/wiki-cache')
def get(url, tries=40):
    """Wikimedia giới hạn tần suất theo địa chỉ mạng: gọi tuần tự, chờ đúng thời gian máy chủ yêu cầu, lưu lại để chạy tiếp được"""
    f = f'{CACHE}/{hashlib.sha1(url.encode()).hexdigest()}'
    if os.path.exists(f): return open(f, 'rb').read()
    for i in range(tries):
        try:
            time.sleep(.3)
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'sights-build-script/1.0 (static site data)'}), timeout=25) as r: b = r.read()
            os.makedirs(CACHE, exist_ok=True); open(f, 'wb').write(b); return b
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or i == tries - 1: raise
            wait = max(int(e.headers.get('retry-after') or 5), 1) + random.random(); print(e.code, 'chờ', round(wait), url[8:60], flush=True); time.sleep(wait)
Q = urllib.parse.quote
SUM = 'https://vi.wikipedia.org/api/rest_v1/page/summary/'
strip = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s or ''))).strip()
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()).strip('-')

def pick(h, cls):
    m = re.search(rf'class="{cls}"[^>]*>(.*?)</', h, re.S); return strip(m[1]) if m else ''
def info(file):
    """Tác giả và giấy phép đọc từ trang của ảnh trên Commons; không rõ giấy phép thì không dùng"""
    h = get('https://commons.wikimedia.org/wiki/File:' + Q(file)).decode().replace('&#95;', '_')
    lic = pick(h, 'licensetpl_short'); a = re.search(r'id="fileinfotpl_aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>', h, re.S); url = pick(h, 'licensetpl_link'); full = re.search(r'class="fullImageLink"[^>]*><a href="([^"]+)"', h) or re.search(r'class="fullMedia"[^>]*>.*?href="([^"]+)"', h, re.S)
    if not re.match(r'(CC BY(-SA)? \d|CC0|Public domain|PD)', lic, re.I) or not full: return None
    by = strip(re.sub(r'<(style|script).*?</\1>', '', a[1], flags=re.S)) if a else ''
    return {'by': by[:70] or 'Không rõ tác giả', 'lic': lic, 'licUrl': url if url.startswith('http') else '', 'page': 'https://commons.wikimedia.org/wiki/File:' + Q(file)}
def place(q):
    """Toạ độ ở Wikidata khi bài không ghi"""
    if not q: return None
    v = json.loads(get(f'https://www.wikidata.org/wiki/Special:EntityData/{q}.json'))['entities'][q]['claims'].get('P625')
    v = v and v[0]['mainsnak'].get('datavalue', {}).get('value'); return v and {'lon': v['longitude'], 'lat': v['latitude']}
def save(url, path, size, ratio=None):
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(url)))).convert('RGB')
    if ratio: im = ImageOps.fit(im, (size, round(size / ratio)), Image.LANCZOS, centering=(.5, .45))
    else: im.thumbnail((size, size), Image.LANCZOS)
    im.save(path, quality=78, method=6)

def prose(s):
    s = re.sub(r'\s*\([^()]*(tiếng|chữ|Hán|Anh:|Pháp:)[^()]*\)', '', s); paras = [re.sub(r'\s+', ' ', x).strip() for x in s.split('\n') if len(x.strip()) > 40]; out = ''
    for x in re.split(r'(?<=[.!?])\s+(?=[A-ZĐÀ-Ỹ"“])', ' '.join(paras)):
        if len(out) + len(x) > 620: break
        out += (' ' if out else '') + x
    return out

if __name__ == '__main__':
    os.makedirs(PIC, exist_ok=True)
    # Lấy trước phần tóm tắt, 3 yêu cầu một lúc, để vòng dưới chỉ còn đọc bản lưu
    def warm(t):
        try: get(SUM + Q(t.partition('|')[0].replace(' ', '_'), safe=''))
        except urllib.error.HTTPError: pass
    with ThreadPoolExecutor(3) as pool: list(pool.map(warm, [t for *_, l in LIST for t in l]))
    good = []
    for area, city, kind, title, show in [(a, c, k, *t.partition('|')[::2]) for a, c, k, l in LIST for t in l]:
        name = show or title
        try: p = json.loads(get(SUM + Q(title.replace(' ', '_'), safe='')))
        except urllib.error.HTTPError as e: print('BỎ, không có bài:', title, e.code, flush=True); continue
        if p.get('type') != 'standard': print('BỎ, trang định hướng:', title, flush=True); continue
        got = usable(p, name, title)
        if not got: print('BỎ, chưa có ảnh dùng được:', title, flush=True); continue
        base, file, pic = got; f = slug(name); c = p.get('coordinates') or place(p.get('wikibase_item')) or on_map(area, name); text = prose(p['extract']) or p['extract']
        if not os.path.exists(f'{PIC}/{f}.webp'):
            wide = f"{base.replace('upload.wikimedia.org', 'thumb.wikimedia.org').replace('/commons/', '/commons/thumb/')}/1280px-{Q(file.replace(' ', '_'))}"
            try: save(wide, f'{PIC}/{f}.webp', 1080, 1.5)
            except (urllib.error.HTTPError, OSError) as e: print('ảnh gốc', repr(e)[:80], name, flush=True); save(base, f'{PIC}/{f}.webp', 1080, 1.5)
        if not c or len(text) < 120: print('XEM LẠI:', name, c, len(text), flush=True)
        good.append({'slug': f, 'name': name, 'area': area, 'city': city, 'kind': kind, 'lng': c and round(c['lon'], 5), 'lat': c and round(c['lat'], 5), 'text': text, 'wiki': p['content_urls']['desktop']['page'], 'by': pic['by'], 'lic': pic['lic'], 'licUrl': pic['licUrl'], 'photo': pic['page']})
        json.dump(good, open(OUT, 'w'), ensure_ascii=False, indent=0)
    print(len(good), 'nơi')

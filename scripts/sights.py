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
    ('hcm', 'TP.HCM', 'Văn hoá', ['Nhà thờ chính tòa Đức Bà Sài Gòn|Nhà thờ Đức Bà', 'Bưu điện trung tâm Sài Gòn', 'Chợ Bến Thành', 'Nhà hát Thành phố Hồ Chí Minh', 'Chùa Vĩnh Nghiêm (Thành phố Hồ Chí Minh)|Chùa Vĩnh Nghiêm', 'Chùa Bà Thiên Hậu (Thành phố Hồ Chí Minh)|Chùa Bà Thiên Hậu', 'Chùa Ngọc Hoàng', 'Chợ Bình Tây']),
    ('hn', 'Hà Nội', 'Lịch sử', ['Văn Miếu – Quốc Tử Giám', 'Hoàng thành Thăng Long', 'Lăng Chủ tịch Hồ Chí Minh', 'Nhà tù Hỏa Lò', 'Cột cờ Hà Nội', 'Cầu Long Biên', 'Ô Quan Chưởng']),
    ('hn', 'Hà Nội', 'Văn hoá', ['Hồ Hoàn Kiếm', 'Đền Ngọc Sơn', 'Chùa Một Cột', 'Chùa Trấn Quốc', 'Nhà hát Lớn Hà Nội', 'Nhà thờ Lớn Hà Nội', 'Đền Quán Thánh', 'Chợ Đồng Xuân']),
    ('dn', 'Đà Nẵng', 'Văn hoá', ['Bảo tàng Nghệ thuật điêu khắc Chăm Đà Nẵng|Bảo tàng Điêu khắc Chăm', 'Cầu Rồng (Đà Nẵng)|Cầu Rồng', 'Nhà thờ chính tòa Đà Nẵng|Nhà thờ Con Gà', 'Ngũ Hành Sơn', 'Cầu Vàng', 'Chùa Linh Ứng']),
    ('ha', 'Hội An', 'Văn hoá', ['Phố cổ Hội An', 'Chùa Cầu', 'Hội quán Phúc Kiến (Hội An)|Hội quán Phúc Kiến', 'Rừng dừa Bảy Mẫu', 'Làng gốm Thanh Hà']),
    ('ha', 'Hội An', 'Di sản', ['Thánh địa Mỹ Sơn']),
    ('dl', 'Đà Lạt', 'Văn hoá', ['Hồ Xuân Hương', 'Ga Đà Lạt', 'Nhà thờ chính tòa Đà Lạt|Nhà thờ Con Gà Đà Lạt', 'Biệt thự Hằng Nga', 'Dinh Bảo Đại (Đà Lạt)|Dinh Bảo Đại', 'Chùa Linh Phước', 'Thiền viện Trúc Lâm Đà Lạt|Thiền viện Trúc Lâm', 'Nhà thờ Domaine de Marie']),
    ('hue', 'Huế', 'Di sản', ['Hoàng thành Huế', 'Chùa Thiên Mụ', 'Lăng Khải Định', 'Lăng Tự Đức', 'Lăng Minh Mạng']),
    ('nt', 'Nha Trang', 'Di sản', ['Tháp Po Nagar|Tháp Bà Ponagar']),
    ('nt', 'Nha Trang', 'Văn hoá', ['Nhà thờ chính tòa Nha Trang|Nhà thờ Núi', 'Chùa Long Sơn (Nha Trang)|Chùa Long Sơn', 'Viện Hải dương học', 'Hòn Chồng', 'Chợ Đầm']),
    ('ct', 'Cần Thơ', 'Văn hoá', ['Chợ nổi Cái Răng', 'Nhà cổ Bình Thủy|Nhà cổ Bình Thuỷ', 'Bến Ninh Kiều', 'Đình Bình Thủy|Đình Bình Thuỷ', 'Chùa Ông (Cần Thơ)|Chùa Ông', 'Thiền viện Trúc Lâm Phương Nam', 'Cầu Cần Thơ', 'Chùa Munirensay']),
    ('hp', 'Hải Phòng', 'Văn hoá', ['Nhà hát Lớn Hải Phòng', 'Đền Nghè', 'Chùa Dư Hàng', 'Đồ Sơn', 'Quần đảo Cát Bà|Cát Bà', 'Bảo tàng Hải Phòng', 'Đình Hàng Kênh', 'Vịnh Lan Hạ', 'Nhà thờ chính tòa Hải Phòng|Nhà thờ lớn Hải Phòng']),
    ('vt', 'Vũng Tàu', 'Văn hoá', ['Tượng Chúa Kitô Vua (Vũng Tàu)|Tượng Chúa Kitô Vua', 'Bạch Dinh', 'Hải đăng Vũng Tàu', 'Thích Ca Phật Đài', 'Niết Bàn Tịnh Xá', 'Nhà Lớn Long Sơn']),
    ('', 'Nơi khác', 'Di sản', ['Vịnh Hạ Long', 'Quần thể danh thắng Tràng An', 'Thành nhà Hồ', 'Vườn quốc gia Phong Nha – Kẻ Bàng', 'Chùa Bái Đính', 'Địa đạo Vịnh Mốc', 'Núi Bà Đen', 'Đền Hùng', 'Chùa Hương']),
]
# Ảnh chọn tay thay cho ảnh đầu bài: tên -> địa chỉ upload.wikimedia.org
PICK = {}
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
        src = PICK.get(name) or (p.get('originalimage') or {}).get('source', '')
        if '/commons/' not in src: print('BỎ, không có ảnh Commons:', title, p['type'], src[-60:], flush=True); continue
        parts = src.split('?')[0].split('/'); file = parts[-2] if '/thumb/' in src else parts[-1]
        pic = info(urllib.parse.unquote(file))
        if not pic: print('BỎ, giấy phép chưa rõ:', title, file, flush=True); continue
        base = src.split('?')[0].replace('/thumb/', '/'); base = base.rsplit('/', 1)[0] if '/thumb/' in src else base
        if not urllib.parse.unquote(file).lower().endswith(('jpg', 'jpeg', 'png', 'webp')) or file.lower().endswith('.svg.png'): print('BỎ, không phải ảnh chụp:', title, file, flush=True); continue
        f = slug(name); c = p.get('coordinates') or place(p.get('wikibase_item')); text = prose(p['extract']) or p['extract']
        if not os.path.exists(f'{PIC}/{f}.webp'):
            n = urllib.parse.unquote(base.rsplit('/', 1)[1]); wide = f"{base.replace('upload.wikimedia.org', 'thumb.wikimedia.org').replace('/commons/', '/commons/thumb/')}/1280px-{Q(n)}"
            try: save(wide, f'{PIC}/{f}.webp', 1080, 1.5)
            except (urllib.error.HTTPError, OSError) as e: print('ảnh gốc', repr(e)[:80], name, flush=True); save(base, f'{PIC}/{f}.webp', 1080, 1.5)
        if not c or len(text) < 120: print('XEM LẠI:', name, c, len(text), flush=True)
        good.append({'slug': f, 'name': name, 'area': area, 'city': city, 'kind': kind, 'lng': c and round(c['lon'], 5), 'lat': c and round(c['lat'], 5), 'text': text, 'wiki': p['content_urls']['desktop']['page'], 'by': pic['by'], 'lic': pic['lic'], 'licUrl': pic['licUrl'], 'photo': pic['page']})
    json.dump(good, open(f'{ROOT}/web/src/sights.json', 'w'), ensure_ascii=False, indent=0)
    print(len(good), 'nơi')

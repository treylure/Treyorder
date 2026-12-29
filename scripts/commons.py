"""Đọc tệp, tác giả và giấy phép từ Wikimedia Commons. Dùng cho logos.py"""
import hashlib, html, os, random, re, time, unicodedata, urllib.error, urllib.parse, urllib.request

ROOT = os.path.join(os.path.dirname(__file__), '..')
CACHE = os.environ.get('WIKI_CACHE', '/tmp/wiki-cache')
def get(url, tries=40):
    """Wikimedia giới hạn tần suất theo địa chỉ mạng: gọi tuần tự, chờ đúng thời gian máy chủ yêu cầu, lưu lại để chạy tiếp được"""
    f = f'{CACHE}/{hashlib.sha1(url.encode()).hexdigest()}'
    if os.path.exists(f): return open(f, 'rb').read()
    for i in range(tries):
        try:
            time.sleep(.3)
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'logo-build-script/1.0 (static site data)'}), timeout=25) as r: b = r.read()
            os.makedirs(CACHE, exist_ok=True); open(f, 'wb').write(b); return b
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or i == tries - 1: raise
            wait = max(int(e.headers.get('retry-after') or 5), 1) + random.random(); print(e.code, 'chờ', round(wait), url[8:60], flush=True); time.sleep(wait)
Q = urllib.parse.quote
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

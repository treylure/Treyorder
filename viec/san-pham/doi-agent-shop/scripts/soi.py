#!/usr/bin/env python3
"""Soi các trang sản phẩm công khai của một web bán hàng. Chỉ đọc, mỗi giây một trang."""
import argparse, collections, html, json, re, sys, time, urllib.parse, urllib.request, urllib.robotparser
UA = 'soi-shop/0.1'
MAU = ['nhập nội dung', 'đang cập nhật', 'lorem ipsum', 'nội dung mẫu', 'sample text', 'your content here']
def tai(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=20) as r:
        return r.read(3_000_000).decode('utf-8', 'ignore')
def dong(s):
    s = re.sub(r'(?is)<(script|style|svg|noscript|template|head)\b.*?</\1>', ' ', s)
    s = re.sub(r'(?i)<(br|/p|/li|/div|/h\d|/tr|/span|/a|/button)[^>]*>', '\n', s)
    return [x for x in (re.sub(r'\s+', ' ', x).strip() for x in html.unescape(re.sub(r'<[^>]+>', '', s)).split('\n')) if x]
def sitemap(goc, sau=0, u=None, xem=None):
    xem = xem if xem is not None else set(); u = u or goc + '/sitemap.xml'
    if u in xem or len(xem) > 8: return []
    xem.add(u)
    try: s = tai(u)
    except Exception: return []
    loc = [html.unescape(x.strip()) for x in re.findall(r'<loc>\s*(?:<!\[CDATA\[)?([^<\]]+)', s)]
    if '<sitemapindex' not in s: return loc
    con = [x for x in loc if 'product' in x or 'san-pham' in x] or loc
    return [y for x in con[:4] for y in sitemap(goc, 1, x, xem)]
def la_san_pham(s): return bool(re.search(r'og:type"[^>]*content="(og:)?product|"@type"\s*:\s*"Product"|schema\.org/Product', s, re.I))
def main():
    p = argparse.ArgumentParser(); p.add_argument('web'); p.add_argument('--so', type=int, default=15); p.add_argument('--ra')
    a = p.parse_args(); w = a.web if '://' in a.web else 'https://' + a.web
    t = urllib.parse.urlsplit(w); goc = f'{t.scheme}://{t.netloc}'
    rb = urllib.robotparser.RobotFileParser()
    try: rb.parse(tai(goc + '/robots.txt').splitlines())
    except Exception: rb.parse([])
    try: nha = tai(goc)
    except Exception as e: sys.exit(f'Không mở được {goc}: {e}')
    ln = [urllib.parse.urljoin(goc, html.unescape(x)) for x in re.findall(r'href="([^"#?]+)"', nha)]
    ung = [u for u in dict.fromkeys([u for u in ([w] if t.path.strip('/') else []) + sitemap(goc) + ln])
           if urllib.parse.urlsplit(u).netloc == t.netloc and urllib.parse.urlsplit(u).path.strip('/') and not re.search(r'\.(css|js|png|jpe?g|svg|ico|xml|webp)$|/(account|cart|search|blogs?|pages?|tin-tuc|collections)(/|$)', u) and rb.can_fetch(UA, u)]
    trang, thu = [], 0
    for u in ung:
        if len(trang) >= a.so or thu >= a.so * 3: break
        thu += 1; time.sleep(1)
        try: s = tai(u)
        except Exception: continue
        if la_san_pham(s): trang.append((u, dong(s), s))
    if not trang: sys.exit('Không nhận ra trang sản phẩm nào. Hãy đưa link một sản phẩm, hoặc xem bằng WebFetch.')
    # dòng có ở hầu hết trang là khung web, không phải mô tả
    dem = collections.Counter(x for _, d, _ in trang for x in set(d)); n = len(trang); loi = []
    def ghi(loai, u, chu): loi.append({'loai': loai, 'link': u, 'chu': chu[:200]})
    for u, d, s in trang:
        rieng = [x for x in d if dem[x] < max(2, n * .6)]; txt = ' '.join(d).lower()
        for x in dict.fromkeys(d):
            if any(m in x.lower() for m in MAU) and len(x) < 160: ghi('chữ mẫu còn sót', u, x)
        if not re.search(r'chất liệu|thành phần|material|gốm|sứ|linen|cotton|lụa|da thật|da bò|tre|gỗ|inox|\d+\s*%', txt): ghi('không thấy chất liệu', u, '')
        if re.search(r'free\s?size', txt) and not re.search(r'\d+\s*(cm|kg)\b', txt): ghi('freesize không có số đo', u, 'Freesize')
        if sum(map(len, [x for x in rieng if len(x) > 40])) < 120: ghi('phần chữ riêng của món rất ngắn', u, ' '.join(x for x in rieng if len(x) > 40))
        for x in set(d):
            if len(x) > 160 and dem[x] >= 3 and n >= 4: ghi('đoạn văn dùng chung nhiều món', u, x)
    gop = {}
    for l in loi:
        g = gop.setdefault((l['loai'], l['chu'] if 'mẫu' in l['loai'] or 'chung' in l['loai'] else ''), {'loai': l['loai'], 'chu': l['chu'], 'link': []}); 
        if l['link'] not in g['link']: g['link'].append(l['link'])
    kq = {'web': goc, 'so_trang_da_xem': n, 'loi': sorted(({**g, 'so_trang': len(g['link']), 'link': g['link'][:5]} for g in gop.values()), key=lambda g: -g['so_trang']),
          'luu_y': 'Máy đọc mã trang. Cần mở trang xem lại vì có chữ khách không nhìn thấy.'}
    out = json.dumps(kq, ensure_ascii=False, indent=1); print(out)
    if a.ra:
        import os; os.makedirs(os.path.dirname(a.ra) or '.', exist_ok=True); open(a.ra, 'w', encoding='utf-8').write(out)
if __name__ == '__main__': main()

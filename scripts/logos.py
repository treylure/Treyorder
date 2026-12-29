"""Gắn logo thật cho quán thuộc chuỗi trên bản đồ.

Chạy sau map_data.py:  pip install pyarrow shapely pillow && python scripts/logos.py
Kết quả: web/public/logos/*.webp và web/src/logos.json (chuỗi, nguồn logo, mã quán).
Chỉ lấy tệp trên Wikimedia Commons có giấy phép dùng lại. Nhãn hiệu vẫn thuộc về chủ của nó: chỉ dùng để nhận ra quán của chính chuỗi đó.
Quán độc lập không có logo mở; chủ quán nhận quán rồi tự tải lên.
"""
import io, json, os, re, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from map_data import AREAS, OUT, fetch, plain
from commons import ROOT, info, get, slug

# tên chuỗi: (tệp trên Commons, tên quán phải bắt đầu bằng hoặc chứa một trong các chữ này, viết liền không dấu)
FILES = {
    'Circle K': ('Circle K logo.svg', ['circlek']), 'WinMart': ('WinMart logo.png', ['winmart']), 'Jollibee': ('Jollibee 2011 wordmark.svg', ['jollibee']), 'Lotteria': ('Lotteria logo (2024).svg', ['lotteria']),
    'Pizza Hut': ('Pizza Hut (2019).svg', ['pizzahut']), "Domino's Pizza": ("Domino's pizza logo.svg", ['domino']), 'The Coffee House': ('The Coffee House logo.svg', ['thecoffeehouse']), 'Texas Chicken': ('Texas Chicken logo.png', ['texaschicken']),
    'FamilyMart': ('FamilyMart Logo (2016-).svg', ['familymart']), 'GS25': ('GS25 Logo.png', ['gs25']), '7-Eleven': ('7-eleven logo.svg', ['7eleven']), 'Ministop': ('MINISTOP logo.svg', ['ministop']), 'KFC': ('KFC logo.svg', ['kfc']),
    "McDonald's": ("McDonald's logo.svg", ['mcdonald']), 'Popeyes': ('Popeyes logo.svg', ['popeyes']), 'MUJI': ('MUJI logo.svg', ['muji']), 'Baskin Robbins': ('Baskin-Robbins logo 2022.svg', ['baskin']), "Swensen's": ('Swensens Logo.svg', ['swensen']),
    'Dairy Queen': ('Dairy Queen logo.svg', ['dairyqueen']), 'Lotte Mart': ('Lotte Mart logo.png', ['lottemart']), 'DOJI': ('DOJI company Logo.png', ['doji']), 'Starbucks': ('Starbucks Corporation Logo 2011.svg', ['starbucks']), 'Burger King': ('Burger King 2020.svg', ['burgerking']),
    'Uniqlo': ('UNIQLO logo.svg', ['uniqlo']), 'Zara': ('Zara Logo.svg', ['zara']), 'H&M': ('H&M-Logo.svg', ['hm']), 'Adidas': ('Adidas Logo.svg', ['adidas']), 'Nike': ('Logo NIKE.svg', ['nike']), 'Puma': ('Puma AG.svg', ['puma']), 'Pandora': ('Pandora logo.svg', ['pandora']),
    'Lacoste': ('Lacoste logo.svg', ['lacoste']), 'Converse': ('Converse logo.svg', ['converse']), 'Crocs': ('Crocs wordmark.svg', ['crocs']), "Levi's": ("Levi's logo.svg", ['levis']), 'Bonchon': ('Bonchon Logo.svg', ['bonchon']), 'Auntie Annes': ("Auntie Anne's logo.svg", ['auntieanne']),
    'PNJ': ('PNJ logo.svg', ['pnj']), 'Highlands Coffee': ('Highlands Coffee logo.svg', ['highlands']), 'Phúc Long': ('Phúc Long logo.svg', ['phuclong']), 'Trung Nguyên': ('Trung Nguyên logo.svg', ['trungnguyen']), 'Vinamilk': ('Vinamilk new logo.svg', ['vinamilk', 'giacmosuaviet']),
}
def one(b):
    file, _ = FILES[b]
    try: i = info(file)
    except Exception as e: print('BỎ', b, repr(e)[:50], flush=True); return None
    if not i: print('BỎ, giấy phép chưa rõ:', b, file, flush=True); return None
    h = get(i['page']).decode(); full = h[h.index('id="file"'):]
    m = re.search(r'<a href="([^"]+)"' if not file.endswith('.svg') else r'<img[^>]+src="([^"]+)"', full)
    src = m[1].replace('&amp;', '&'); src = 'https:' + src if src.startswith('//') else src
    im = Image.open(io.BytesIO(get(src))).convert('RGBA'); im = im.crop(im.getchannel('A').getbbox() or (0, 0, *im.size)); im.thumbnail((224, 224), Image.LANCZOS)
    box = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); box.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2)); os.makedirs(f'{ROOT}/web/public/logos', exist_ok=True)
    box.save(f'{ROOT}/web/public/logos/{slug(b)}.webp', quality=85, method=6); print('ĐƯỢC', b, i['lic'], im.size, flush=True)
    return {'name': b, 'file': slug(b), **i}

if __name__ == '__main__':
    def brands(a):
        shown = {p[0]: p[1] for p in json.load(open(f'{OUT}/{a}.json'))['places']}
        return [(r['id'], shown[r['id']], ((r['brand'] or {}).get('names') or {}).get('primary') or '') for r in fetch(a, 'places', 'place', ['id', 'brand'], '-hang') if r['id'] in shown]
    with ThreadPoolExecutor(4) as t: rows = [x for l in t.map(brands, AREAS) for x in l]
    got, ids = [], {}
    # Tệp gốc (png) ở máy chủ giới hạn lượt tải nên để sau; xong chuỗi nào ghi chuỗi đó
    for b in sorted(FILES, key=lambda b: not FILES[b][0].endswith('.svg')):
        # Tên quán phải mở đầu bằng tên chuỗi, và nguồn dữ liệu cũng ghi là chuỗi đó. Quán ghi hàng nhái, hàng sỉ thì bỏ
        l = [pid for pid, name, brand in rows if not re.search('chính hãng|authentic|outlet|hàng hiệu', name, re.I) and any(plain(name).startswith(w) and (w in plain(brand) or w == 'giacmosuaviet') for w in FILES[b][1])]
        if not l: print('không có quán nào:', b, flush=True); continue
        g = one(b)
        if not g: continue
        got.append(g); ids[g['file']] = l; print('   ', len(l), 'quán', flush=True)
        json.dump({'brands': got, 'ids': ids}, open(f'{ROOT}/web/src/logos.json', 'w'), ensure_ascii=False, indent=0)
    print('XONG', len(got), 'chuỗi', sum(map(len, ids.values())), 'quán')

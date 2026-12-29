#!/usr/bin/env python3
"""Đối chiếu bài viết với thông tin thật. Thoát mã 1 nếu có bài chưa đạt."""
import json, pathlib, re, sys
CAM = ['tốt nhất', 'số 1', 'số một', '100%', 'cao cấp', 'sang trọng', 'chữa', 'đặc trị', 'cam kết', 'duy nhất', 'rẻ nhất']
CHAT = ['cotton', 'linen', 'lanh', 'polyester', 'lụa', 'silk', 'len', 'kaki', 'jean', 'denim', 'da thật', 'da bò', 'voan', 'ren', 'nhung', 'thun', 'gốm', 'sứ', 'tre', 'mây', 'cói', 'gỗ', 'inox']
def so(s): return {re.sub(r'[.,](?=\d{3}\b)', '', x).replace(',', '.') for x in re.findall(r'\d+(?:[.,]\d+)*', s)}
def co(tu, s): return re.search(r'(?<!\w)' + re.escape(tu) + r'(?!\w)', s)
def soat(that, bai, hoso=''):
    t = json.dumps(that, ensure_ascii=False).lower(); b = re.sub(r'\[shop bổ sung:[^\]]*\]', '', bai, flags=re.I).lower(); loi = []
    than = re.sub(r'(?m)^\s*\d+[.)]\s', '', b)
    for x in sorted(so(than) - so(t) - so(hoso)): loi.append(f'số "{x}" không có trong thông tin món hay hồ sơ shop')
    for x in CHAT:
        if co(x, b) and not co(x, t): loi.append(f'chất liệu "{x}" không có trong thông tin món')
    for x in CAM:
        if co(x, b) and not (x == '100%' and '100%' in t): loi.append(f'từ không nên dùng: "{x}"')
    return loi
if __name__ == '__main__':
    if len(sys.argv) not in (3, 4): sys.exit('Cách dùng: kiem.py <thư mục json> <thư mục bài> [ho-so.md]')
    h, b = map(pathlib.Path, sys.argv[1:3]); hs = pathlib.Path(sys.argv[3]).read_text('utf-8') if len(sys.argv) == 4 else ''; hong = 0; ds = sorted(b.glob('*.md'))
    if not ds: sys.exit('Không có bài nào để soát')
    for f in ds:
        j = h / (f.stem + '.json')
        loi = soat(json.loads(j.read_text('utf-8')), f.read_text('utf-8'), hs) if j.exists() else ['không có tệp thông tin món']
        hong += bool(loi); print(f.stem, 'CHƯA ĐẠT' if loi else 'ĐẠT', *('\n  - ' + x for x in loi))
    sys.exit(1 if hong else 0)

// Xử lý ảnh ngay trong trình duyệt: thu nhỏ trước khi gửi, lấy màu chủ đạo. Vẽ lại ảnh cũng bỏ luôn vị trí chụp nằm trong tệp.
async function draw(src: Blob, max: number, fill = '') {
  const b = await createImageBitmap(src).catch(() => { throw new Error('Không đọc được ảnh này. Chọn ảnh PNG, JPG hoặc WebP') }), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k))
  const x = c.getContext('2d', { willReadFrequently: true })!
  if (fill) { x.fillStyle = fill; x.fillRect(0, 0, c.width, c.height) }
  x.drawImage(b, 0, 0, c.width, c.height); b.close()
  return c
}
export const shrinkLogo = async (f: Blob) => (await draw(f, 512)).toDataURL('image/png')
/** Ảnh chụp bằng điện thoại thường 4 đến 10MB, quá mức máy chủ nhận */
export async function shrinkPhoto(f: Blob): Promise<Blob> {
  const c = await draw(f, 1600, '#ffffff')
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Không xử lý được ảnh này'))), 'image/jpeg', 0.86))
}
/** Vài màu nổi nhất trong logo hoặc ảnh, bỏ màu xám, trắng, đen */
export async function colorsOf(url: string): Promise<string[]> {
  const c = await draw(await (await fetch(url)).blob(), 64), d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data, box = new Map<number, number[]>()
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]], hi = Math.max(r, g, b), lo = Math.min(r, g, b)
    if (a < 200 || hi < 50 || (hi - lo) / hi < 0.35) continue
    const k = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5), v = box.get(k) ?? [0, 0, 0, 0]
    v[0]++; v[1] += r; v[2] += g; v[3] += b; box.set(k, v)
  }
  const out: number[][] = []
  for (const [n, r, g, b] of [...box.values()].sort((x, y) => y[0] - x[0])) { const v = [r / n, g / n, b / n]; if (out.every((o) => Math.hypot(...o.map((x, i) => x - v[i])) > 70)) out.push(v); if (out.length === 3) break }
  return out.map((v) => '#' + v.map((x) => Math.round(x).toString(16).padStart(2, '0')).join(''))
}

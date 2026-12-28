// Dữ liệu mẫu để chạy thử. Mọi shop, khách, đơn và đánh giá ở đây đều là hư cấu.
import { run, tx } from './db.ts'
import { createVoucher, openShop, register, shopOf } from './core.ts'

export function seed() {
  const day = 864e5, now = Date.now()
  const user = (phone: string, name: string) => register({ phone, name, password: 'treyorder' })
  const P: Record<string, { id: number; v: { id: number; name: string; price: number }[]; shop: number; name: string }> = {}
  const add = (shop: number, art: string, name: string, category: string, description: string, variants: [string, number, number][]) => {
    const id = run('INSERT INTO products (shop_id,name,category,description,art,created_at) VALUES (?,?,?,?,?,?)', shop, name, category, description, art, now).id
    P[art] = { id, shop, name, v: variants.map(([n, price, stock]) => ({ name: n, price, id: run('INSERT INTO variants (product_id,name,price,stock) VALUES (?,?,?,?)', id, n, price, stock).id })) }
  }
  const sizes = (color: string, price: number, stock: number[]) => ['S', 'M', 'L', 'XL'].map((s, i) => [`${s}, ${color}`, price, stock[i]] as [string, number, number])

  const s1 = openShop(user('0900000001', 'Cô Sáu'), { name: 'Bếp Cô Sáu', kind: 'food', slogan: 'Phở, cơm tấm, bánh mì nấu mỗi sáng', address: '45 Nguyễn Trãi, Quận 5, TP.HCM', hours: '6:00 đến 21:00', sign_bg: '#c8281c', sign_fg: '#FFE98A', sign_font: 'pacifico', ship_fee: 15000, free_ship_min: 200000 })
  const s2 = openShop(user('0900000002', 'Hạnh Dung'), { name: 'May Mặc Hạnh Dung', kind: 'fashion', slogan: 'Đồ mặc mỗi ngày, may tại nhà', address: '112 Lê Văn Sỹ, Quận 3, TP.HCM', hours: '9:00 đến 21:30', sign_bg: '#1d3f8f', sign_fg: '#ffffff', sign_font: 'lobster', ship_fee: 25000, free_ship_min: 500000 })
  const s3 = openShop(user('0900000003', 'Chú Bảy'), { name: 'Tạp Hoá Chú Bảy', kind: 'grocery', slogan: 'Thiếu gì chạy qua chú Bảy', address: '8 Phan Đình Phùng, Đà Lạt', hours: '5:30 đến 22:00', sign_bg: '#ffffff', sign_fg: '#c8281c', sign_font: 'bungee', ship_fee: 12000, free_ship_min: 150000 })
  const s4 = openShop(user('0900000004', 'Anh Lư'), { name: 'Gốm Nhà Lư', kind: 'craft', slogan: 'Chén, ấm, bình men tro nung củi', address: 'Xóm lò, Lái Thiêu, Bình Dương', hours: '8:00 đến 18:00', sign_bg: '#17606b', sign_fg: '#f7f1d5', sign_font: 'paytone', ship_fee: 35000, free_ship_min: 600000 })

  add(s1.id, 'pho', 'Phở bò tái', 'Món nước', 'Nước dùng ninh xương bò từ 3 giờ sáng. Bánh phở tươi, thịt bò tái, kèm rau thơm và chanh ớt gói riêng.', [['Tô thường', 45000, 60], ['Tô lớn', 60000, 40]])
  add(s1.id, 'com-tam', 'Cơm tấm sườn trứng', 'Cơm', 'Sườn cốt lết ướp sả nướng than, trứng ốp la, đồ chua và nước mắm pha.', [['Phần thường', 42000, 45], ['Thêm sườn', 65000, 20]])
  add(s1.id, 'banh-mi', 'Bánh mì thịt nguội', 'Bánh mì', 'Bánh mì nướng giòn, pa tê nhà làm, chả lụa, thịt nguội, dưa leo và ngò.', [['Một ổ', 25000, 80]])
  add(s1.id, 'ca-phe', 'Cà phê sữa đá', 'Đồ uống', 'Cà phê robusta pha phin, sữa đặc, đá viên để riêng khi giao.', [['Ly thường', 20000, 100], ['Ly lớn', 28000, 5]])
  add(s2.id, 'so-mi', 'Áo sơ mi đũi cổ trụ', 'Áo', 'Vải đũi pha cotton, mặc mát và ít nhăn. Form rộng vừa, cổ trụ, nút gỗ.', [...sizes('xanh rêu', 245000, [8, 12, 9, 4]), ...sizes('trắng', 245000, [6, 10, 7, 0])])
  add(s2.id, 'ao-thun', 'Áo thun cotton cổ tròn', 'Áo', 'Cotton hai chiều 230gsm, dày vừa, không lộ. Giặt máy thoải mái.', sizes('đỏ gạch', 129000, [20, 30, 22, 10]))
  add(s2.id, 'vay', 'Váy hoa dáng suông', 'Váy', 'Vải lụa hoa nhí, có lót, dài qua gối. Hợp đi chơi, đi làm.', sizes('hoa vàng', 320000, [5, 7, 3, 2]))
  add(s2.id, 'quan', 'Quần ống suông lưng thun', 'Quần', 'Vải tuyết mưa đứng dáng, lưng thun phía sau, có hai túi sâu.', sizes('xanh đen', 265000, [9, 14, 11, 6]))
  add(s3.id, 'nuoc-mam', 'Nước mắm cá cơm 40 độ đạm', 'Gia vị', 'Nước mắm nhĩ cá cơm ủ chượp, chai thuỷ tinh.', [['Chai 500ml', 85000, 40], ['Thùng 6 chai', 480000, 6]])
  add(s3.id, 'gao', 'Gạo thơm dẻo', 'Gạo', 'Hạt dài, cơm dẻo mềm, để nguội vẫn ngon. Gạo mới xay trong tháng.', [['Túi 5kg', 165000, 25], ['Bao 10kg', 320000, 12]])
  add(s3.id, 'non-la', 'Nón lá đan tay', 'Đồ dùng', 'Lá cọ hai lớp, mười sáu vành tre, có quai lụa.', [['Một cái', 70000, 15]])
  add(s4.id, 'am-tra', 'Bộ ấm trà men ngọc', 'Ấm chén', 'Một ấm 400ml và bốn chén, men ngọc rạn nhẹ. Mỗi bộ có sắc men hơi khác nhau.', [['Bộ 5 món', 390000, 8]])
  add(s4.id, 'to-gom', 'Tô gốm vẽ con gà', 'Chén tô', 'Tô gốm vẽ tay hình gà trống theo lối Lái Thiêu xưa, miệng tô 18cm.', [['Một tô', 65000, 48], ['Bộ 6 tô', 360000, 7]])
  add(s4.id, 'binh-hoa', 'Bình hoa men tro', 'Bình', 'Bình cao 28cm, men tro củi chảy tự nhiên, đựng nước không rò.', [['Một bình', 280000, 5]])

  const v = (shop: number | null, code: string, kind: string, value: number, max: number, min: number, quantity: number, live = 0) =>
    run('INSERT INTO vouchers (shop_id,code,kind,value,max_discount,min_spend,quantity,live_only,ends_at) VALUES (?,?,?,?,?,?,?,?,?)', shop, code, kind, value, max, min, quantity, live, now + 30 * day)
  v(null, 'PHOMOI', 'percent', 15, 30000, 60000, 500)
  v(null, 'FREESHIP', 'ship', 0, 0, 99000, 300)
  createVoucher(s1.id, { code: 'SANGNGON', kind: 'amount', value: 10000, min_spend: 80000, quantity: 100, days: 30 })
  createVoucher(s2.id, { code: 'HANHDUNG', kind: 'percent', value: 10, max_discount: 50000, min_spend: 250000, quantity: 80, days: 30 })
  createVoucher(s2.id, { code: 'LIVE30K', kind: 'amount', value: 30000, min_spend: 200000, quantity: 50, days: 30, live_only: true })
  createVoucher(s4.id, { code: 'NHALU40', kind: 'amount', value: 40000, min_spend: 350000, quantity: 40, days: 30 })

  const at19 = (d: number) => { const t = new Date(now + 7 * 36e5 + d * day); t.setUTCHours(19, 30, 0, 0); return t.getTime() - 7 * 36e5 }
  run('INSERT INTO lives (shop_id,title,starts_at) VALUES (?,?,?)', s2.id, 'Lên đồ mới, thử size trực tiếp', at19(1))
  run('INSERT INTO lives (shop_id,title,starts_at) VALUES (?,?,?)', s4.id, 'Mở lò gốm, chọn men tận tay', at19(2))

  const buyers = [['0911000001', 'Nguyễn Minh Thư'], ['0911000002', 'Trần Quốc Bảo'], ['0911000003', 'Lê Thị Ngọc'], ['0911000004', 'Phạm Gia Huy']].map(([p, n]) => { const id = user(p, n); run('UPDATE users SET address=? WHERE id=?', '12 Lê Lợi, Quận 1, TP.HCM', id); return { id, n, p } })
  const order = (b: number, art: string, vi: number, qty: number, daysAgo: number, status: string, r?: [number, string, string?], note = '') => {
    const p = P[art], x = p.v[vi], sub = x.price * qty, ship = 15000, u = buyers[b], t = now - daysAgo * day - 36e5
    const o = run('INSERT INTO orders (user_id,shop_id,status,name,phone,address,pay,subtotal,discount,ship,total,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', u.id, p.shop, status, u.n, u.p, '12 Lê Lợi, Quận 1, TP.HCM', 'cod', sub, 0, ship, sub + ship, t).id
    const i = run('INSERT INTO order_items (order_id,product_id,variant_id,product_name,variant_name,price,qty,note) VALUES (?,?,?,?,?,?,?,?)', o, p.id, x.id, p.name, x.name, x.price, qty, note).id
    if (r) run('INSERT INTO reviews (order_item_id,product_id,user_id,stars,body,reply,created_at) VALUES (?,?,?,?,?,?,?)', i, p.id, u.id, r[0], r[1], r[2] ?? '', t + day / 2)
  }
  tx(() => {
    order(0, 'pho', 1, 2, 6, 'done', [5, 'Nước dùng trong mà đậm, giao tới còn nóng.', 'Cảm ơn Thư nhiều, mai cô nấu tiếp.'])
    order(1, 'pho', 0, 1, 4, 'done', [4, 'Ngon, hơi ít bánh phở so với mình ăn.'])
    order(2, 'com-tam', 0, 3, 5, 'done', [5, 'Sườn thơm mùi sả, trứng lòng đào.'])
    order(3, 'banh-mi', 0, 4, 3, 'done', [4, 'Bánh giòn, pa tê ngon.'])
    order(0, 'ca-phe', 0, 2, 2, 'done', [5, 'Đá để riêng nên không bị loãng.'])
    order(1, 'com-tam', 1, 2, 1, 'done', [3, 'Giao trễ hơn hẹn 20 phút, đồ ăn thì ổn.'])
    order(2, 'pho', 1, 2, 0, 'new', undefined, 'Ít hành')
    order(3, 'ca-phe', 1, 3, 0, 'new')
    order(0, 'so-mi', 1, 1, 8, 'done', [5, 'Vải mát, mặc size M cao 1m60 vừa đẹp.', 'Cảm ơn bạn, shop sắp về thêm màu be.'])
    order(3, 'ao-thun', 2, 2, 5, 'done', [4, 'Vải dày dặn, màu đậm hơn hình một chút.'])
    order(2, 'vay', 1, 1, 3, 'done', [5, 'Hoa nhí xinh, có lót nên không lộ.'])
    order(1, 'quan', 2, 1, 1, 'shipping')
    order(2, 'nuoc-mam', 0, 2, 6, 'done', [5, 'Thơm, chấm rau luộc rất hợp.'])
    order(1, 'gao', 0, 1, 4, 'done', [4, 'Cơm dẻo, để nguội vẫn mềm.'])
    order(3, 'am-tra', 0, 1, 7, 'done', [5, 'Men lên đẹp, gói rất kỹ, không sứt.'])
    order(0, 'to-gom', 1, 1, 2, 'done', [5, 'Con gà vẽ tay mỗi tô một kiểu.'])
  })
  if (!shopOf(1)) throw new Error('Tạo dữ liệu mẫu thất bại')
}

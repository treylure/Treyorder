// Dữ liệu mẫu để chạy thử. Mọi shop, khách, đơn và đánh giá ở đây đều là hư cấu.
import { run, tx } from './db.ts'
import { createVoucher, openShop, register, shopOf } from './core.ts'

export function seed() {
  const day = 864e5, now = Date.now()
  const user = (phone: string, name: string) => register({ phone, name, password: 'treyorder', agree: true })
  const P: Record<string, { id: number; v: { id: number; name: string; price: number }[]; shop: number; name: string }> = {}
  const add = (shop: number, art: string, name: string, category: string, description: string, variants: [string, number, number][]) => {
    const id = run('INSERT INTO products (shop_id,name,category,description,image,created_at) VALUES (?,?,?,?,?,?)', shop, name, category, description, `/photos/${art}.webp`, now).id
    P[art] = { id, shop, name, v: variants.map(([n, price, stock]) => ({ name: n, price, id: run('INSERT INTO variants (product_id,name,price,stock) VALUES (?,?,?,?)', id, n, price, stock).id })) }
  }
  const sizes = (color: string, price: number, stock: number[]) => ['S', 'M', 'L', 'XL'].map((s, i) => [`${s}, ${color}`, price, stock[i]] as [string, number, number])

  const s1 = openShop(user('0900000001', 'Cô Sáu'), { name: 'Bếp Cô Sáu', kind: 'food', slogan: 'Phở, cơm gà, bánh mì nấu mỗi sáng', address: '45 Nguyễn Trãi, Quận 5, TP.HCM', hours: '6:00 đến 21:00', sign_bg: '#c8281c', sign_fg: '#FFE98A', sign_font: 'pacifico', ship_fee: 15000, free_ship_min: 200000, legal_name: 'Hộ kinh doanh mẫu', legal_address: 'Địa chỉ mẫu, không có thật', lead: '30 đến 60 phút', cover: '/photos/shop-food.webp' })
  const s2 = openShop(user('0900000002', 'Hạnh Dung'), { name: 'May Mặc Hạnh Dung', kind: 'fashion', slogan: 'Đồ mặc mỗi ngày, may tại nhà', address: '112 Lê Văn Sỹ, Quận 3, TP.HCM', hours: '9:00 đến 21:30', sign_bg: '#1d3f8f', sign_fg: '#ffffff', sign_font: 'lobster', ship_fee: 25000, free_ship_min: 500000, legal_name: 'Hộ kinh doanh mẫu', legal_address: 'Địa chỉ mẫu, không có thật', lead: '2 đến 4 ngày', cover: '/photos/shop-fashion.webp' })
  const s3 = openShop(user('0900000003', 'Chú Bảy'), { name: 'Tạp Hoá Chú Bảy', kind: 'grocery', slogan: 'Thiếu gì chạy qua chú Bảy', address: '8 Phan Đình Phùng, Đà Nẵng', hours: '5:30 đến 22:00', sign_bg: '#ffffff', sign_fg: '#c8281c', sign_font: 'bungee', ship_fee: 12000, free_ship_min: 150000, legal_name: 'Hộ kinh doanh mẫu', legal_address: 'Địa chỉ mẫu, không có thật', lead: 'Trong ngày', cover: '/photos/shop-grocery.webp' })
  const s4 = openShop(user('0900000004', 'Anh Lư'), { name: 'Gốm Nhà Lư', kind: 'craft', slogan: 'Chén, ấm, bình men tro nung củi', address: 'Xóm lò, Hội An', hours: '8:00 đến 18:00', sign_bg: '#17606b', sign_fg: '#f7f1d5', sign_font: 'paytone', ship_fee: 35000, free_ship_min: 600000, legal_name: 'Hộ kinh doanh mẫu', legal_address: 'Địa chỉ mẫu, không có thật', lead: '3 đến 5 ngày', cover: '/photos/shop-craft.webp' })

  add(s1.id, 'pho', 'Phở bò tái', 'Món nước', 'Nước dùng ninh xương bò từ 3 giờ sáng. Bánh phở tươi, thịt bò tái, kèm rau thơm và chanh ớt gói riêng.', [['Tô thường', 45000, 60], ['Tô lớn', 60000, 40]])
  add(s1.id, 'com-tam', 'Cơm gà nướng trứng', 'Cơm', 'Đùi gà ướp sả nướng than, trứng ốp la, rau tươi và nước mắm pha.', [['Phần thường', 42000, 45], ['Thêm gà', 65000, 20]])
  add(s1.id, 'banh-mi', 'Bánh mì thịt nướng', 'Bánh mì', 'Bánh mì nướng giòn, thịt nướng thái mỏng, đồ chua, dưa leo và ngò.', [['Một ổ', 25000, 80]])
  add(s1.id, 'ca-phe', 'Cà phê sữa phin', 'Đồ uống', 'Cà phê robusta pha phin, sữa đặc. Đá viên để riêng khi giao.', [['Ly thường', 20000, 100], ['Ly lớn', 28000, 5]])
  add(s1.id, 'goi-cuon', 'Gỏi cuốn tôm', 'Món cuốn', 'Tôm luộc, bún, rau sống cuốn bánh tráng, chấm tương đậu phộng.', [['Phần 6 khoanh', 35000, 40]])
  add(s1.id, 'cha-gio', 'Chả giò chiên', 'Món cuốn', 'Chả giò nhân thịt chiên giòn, ăn kèm ngò và tương ớt chua ngọt.', [['Phần 6 cuốn', 48000, 35]])
  add(s1.id, 'bun-bo', 'Bún bò Huế', 'Món nước', 'Nước dùng sả và mắm ruốc, bún sợi to, thịt bò và hành ngò.', [['Tô thường', 50000, 30], ['Tô lớn', 65000, 20]])
  add(s2.id, 'so-mi', 'Áo sơ mi hồng dệt hoa', 'Áo', 'Vải cotton dệt hoa nhỏ, cổ cứng, nút trắng. Giao kèm hộp.', sizes('hồng', 245000, [8, 12, 9, 4]))
  add(s2.id, 'vay-caro', 'Váy ca rô tay ngắn', 'Váy', 'Vải cotton kẻ ca rô, chân váy xếp ly xoè nhẹ, dài qua gối.', sizes('xanh trắng', 289000, [20, 30, 22, 10]))
  add(s2.id, 'vay-hoa', 'Váy hoa hai dây', 'Váy', 'Vải lụa in hoa hồng, viền ren ngực, có lót. Hợp đi chơi, đi biển.', sizes('hoa hồng', 320000, [5, 7, 3, 2]))
  add(s2.id, 'dam-soc', 'Đầm sọc tay dài', 'Váy', 'Đầm cổ chữ V, sọc nhiều màu, có đai eo. Tay dài ôm nhẹ.', sizes('sọc vàng', 350000, [4, 6, 5, 0]))
  add(s2.id, 'quan', 'Quần jean xanh nhạt', 'Quần', 'Jean cotton dày vừa, giặt mềm sẵn, ống đứng.', sizes('xanh nhạt', 265000, [9, 14, 11, 6]))
  add(s2.id, 'khan', 'Khăn len đan tay', 'Phụ kiện', 'Len sợi to, đan tay, ấm và mềm. Hợp mang đi Đà Lạt.', [['Đỏ gạch', 180000, 12]])
  add(s3.id, 'nuoc-mam', 'Nước mắm Thái chai lớn', 'Gia vị', 'Nước mắm nhập Thái, chai thuỷ tinh, dùng nấu và pha chấm.', [['Một chai', 85000, 40], ['Thùng 6 chai', 480000, 6]])
  add(s3.id, 'trung', 'Trứng gà, vịt, cút', 'Đồ tươi', 'Trứng lấy mỗi sáng, lót rơm khi giao. Quả nào vỡ chú Bảy đổi quả mới.', [['10 trứng gà', 38000, 60], ['10 trứng vịt', 42000, 40], ['30 trứng cút', 27000, 50]])
  add(s3.id, 'mat-ong', 'Mật ong hũ gấu', 'Đồ khô', 'Mật ong hoa rừng, hũ nhựa hình gấu có nắp bóp.', [['Hũ 350g', 95000, 25]])
  add(s3.id, 'gung', 'Gừng sấy phủ đường', 'Đồ khô', 'Gừng lát sấy phủ đường, cay ấm, bán theo lạng.', [['Gói 200g', 45000, 30]])
  add(s4.id, 'am-tra', 'Bộ ấm trà quai mây', 'Ấm chén', 'Ấm men tro 500ml quai mây và hai chén. Mỗi bộ có sắc men hơi khác nhau.', [['Bộ 3 món', 390000, 8]])
  add(s4.id, 'to-gom', 'Tô men xanh chảy', 'Chén tô', 'Tô gốm phủ men xanh lam chảy tự nhiên, miệng tô 14cm.', [['Một tô', 65000, 48], ['Bộ 6 tô', 360000, 7]])
  add(s4.id, 'chen', 'Chén men trắng ngà', 'Chén tô', 'Chén xoay tay, men ngà rạn hoa, lòng chén nâu.', [['Một chén', 55000, 36], ['Bộ 4 chén', 200000, 9]])
  add(s4.id, 'binh-hoa', 'Bình hoa men rạn', 'Bình', 'Bình cao 28cm, cổ men xanh, thân rạn đen, đựng nước không rò.', [['Một bình', 280000, 5]])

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
    order(2, 'com-tam', 0, 3, 5, 'done', [5, 'Gà thơm mùi sả, trứng lòng đào.'])
    order(3, 'banh-mi', 0, 4, 3, 'done', [4, 'Bánh giòn, pa tê ngon.'])
    order(0, 'ca-phe', 0, 2, 2, 'done', [5, 'Đá để riêng nên không bị loãng.'])
    order(1, 'com-tam', 1, 2, 1, 'done', [3, 'Giao trễ hơn hẹn 20 phút, đồ ăn thì ổn.'])
    order(2, 'pho', 1, 2, 0, 'new', undefined, 'Ít hành')
    order(3, 'ca-phe', 1, 3, 0, 'new')
    order(0, 'goi-cuon', 0, 2, 9, 'done', [5, 'Tôm tươi, cuốn chắc tay.'])
    order(2, 'bun-bo', 0, 1, 8, 'done', [4, 'Cay vừa, thơm sả.'])
    order(0, 'so-mi', 1, 1, 8, 'done', [5, 'Vải mát, mặc size M cao 1m60 vừa đẹp.', 'Cảm ơn bạn, shop sắp về thêm màu be.'])
    order(3, 'vay-caro', 2, 2, 5, 'done', [4, 'Vải dày dặn, màu đậm hơn hình một chút.'])
    order(2, 'vay-hoa', 1, 1, 3, 'done', [5, 'Hoa xinh, có lót nên không lộ.'])
    order(0, 'khan', 0, 1, 2, 'done', [5, 'Len mềm, không ngứa cổ.'])
    order(1, 'quan', 2, 1, 1, 'shipping')
    order(2, 'nuoc-mam', 0, 2, 6, 'done', [5, 'Thơm, chấm rau luộc rất hợp.'])
    order(1, 'trung', 0, 3, 4, 'done', [4, 'Trứng mới, gói kỹ, không vỡ quả nào.'])
    order(3, 'am-tra', 0, 1, 7, 'done', [5, 'Men lên đẹp, gói rất kỹ, không sứt.'])
    order(0, 'to-gom', 1, 1, 2, 'done', [5, 'Men mỗi tô chảy một kiểu, nhìn thích mắt.'])
  })
  // Shop mẫu nằm trên bản đồ thật để xem thử; địa chỉ của chúng là hư cấu
  for (const [id, area, lat, lng] of [[s1.id, 'hcm', 10.75722, 106.67988], [s2.id, 'hcm', 10.78836, 106.67862], [s3.id, 'dn', 16.06772, 108.22214], [s4.id, 'ha', 15.87842, 108.32596]] as const) run('UPDATE shops SET area=?, lat=?, lng=? WHERE id=?', area, lat, lng, id)
  user('0900000009', 'Quản trị thử')
  if (!shopOf(1)) throw new Error('Tạo dữ liệu mẫu thất bại')
}

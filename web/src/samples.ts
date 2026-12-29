import type { PresetId } from '../../server/theme.ts'
import type { Row } from './lib.ts'
// Hàng minh hoạ, chỉ dùng trên trang giới thiệu. Shop thật luôn bắt đầu trống
const make = (k: string, l: [string, number, number?][]): Row[] => l.map(([title, price, compare = 0], i) => ({ id: i + 1, title, handle: 'mau', images: [`/anh/${k}-${i + 1}.webp`], price, price_max: price, compare, variants: 1, in_stock: 1 }))
export const SAMPLES: Record<PresetId, { name: string; text: string; items: Row[] }> = {
  pho: { name: 'Quần áo', text: 'Hàng mới lên kệ mỗi tuần.', items: make('pho', [['Áo sơ mi vải lanh', 390000], ['Áo khoác bò', 620000, 780000], ['Giày vải trắng', 540000], ['Túi vải canvas', 180000]]) },
  lua: { name: 'Gốm và hoa', text: 'Đồ làm tay cho góc nhà bạn.', items: make('lua', [['Bình gốm men mờ', 320000], ['Chén trà', 95000], ['Nến thơm', 210000], ['Hoa khô', 150000]]) },
  cho: { name: 'Đồ ăn', text: 'Làm trong ngày, giao trong ngày.', items: make('cho', [['Bánh mì bơ', 45000], ['Dâu tươi, hộp 500g', 120000, 145000], ['Mật ong, hũ 350ml', 160000], ['Cam, túi 1kg', 60000]]) },
  dem: { name: 'Cà phê và đồ điện tử', text: 'Rang mới, giao trong tuần.', items: make('dem', [['Cà phê hạt, 250g', 135000], ['Tai nghe chụp tai', 890000, 1090000], ['Đồng hồ dây da', 1250000], ['Bình pha tay', 420000]]) },
}

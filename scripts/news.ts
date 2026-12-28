// Lấy tin mới ghi vào web/public/news.json (bản tin đi kèm) và tin-moi.json (để ghi vào kho dữ liệu của bản xem trên web).
// Chạy: node scripts/news.ts   (sau proxy: NODE_USE_ENV_PROXY=1 node scripts/news.ts)
import { writeFileSync } from 'node:fs'
import { pull } from '../server/news.ts'
const n = await pull()
if (!n.items.length) { console.error('Không lấy được tin nào, giữ bản cũ'); process.exit(1) }
const json = JSON.stringify(n)
writeFileSync('web/public/news.json', json)
writeFileSync('tin-moi.json', JSON.stringify({ json }))
console.log(`${n.items.length} tin, ${n.items.filter((x) => x.also.length).length} tin nhiều báo cùng đăng`)

// Vài hàm của Node mà mã máy chủ cần, viết lại cho bản xem trên web.
// Bản này không lưu dữ liệu thật: mật khẩu chỉ nằm trong bộ nhớ của tab đang mở.
import { Buffer } from 'buffer'
import initSqlJs from 'sql.js/dist/sql-wasm-inline.js'

;(globalThis as any).Buffer = Buffer
export const randomBytes = (n: number) => Buffer.from(crypto.getRandomValues(new Uint8Array(n)))
export const randomUUID = () => randomBytes(16).toString('hex')
export const scryptSync = (pw: string, salt: string, n: number) => {
  const out = new Uint8Array(n)
  let h = 2166136261
  for (let i = 0; i < n; i++) { for (const c of `${i}${salt}${pw}`) h = Math.imul(h ^ c.codePointAt(0)!, 16777619); out[i] = h >>> 16 }
  return Buffer.from(out)
}
export const timingSafeEqual = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i])
export const mkdirSync = () => {}
export const existsSync = () => false
export const readFileSync = () => ''
export const join = (...p: string[]) => p.join('/')

/** Ảnh vừa tải lên, giữ trong bộ nhớ */
const files: Map<string, string> = ((globalThis as any).demoFiles = new Map())
export const writeFile = async (path: string, b: Uint8Array) => { files.set('/uploads/' + path.split('/').at(-1), URL.createObjectURL(new Blob([b as BlobPart]))) }

/** Dữ liệu bản đồ nằm cạnh trang web */
export const readFile = async (path: string) => {
  if (path.endsWith('news.json')) {
    // Tin mới do lịch cập nhật ghi vào kho dữ liệu của trang; không có thì dùng bản đi kèm
    const db = await Promise.race([(globalThis as any).claude?.use('db'), new Promise((r) => setTimeout(r, 4000))]).catch(() => null)
    const d = await Promise.race([db?.doc('news/latest').get(), new Promise((r) => setTimeout(r, 4000))]).catch(() => null)
    if (d?.exists && typeof d.data().json === 'string') return d.data().json as string
  }
  const r = await fetch('./' + path.replace('web/public/', '')); if (!r.ok) throw new Error('Không tải được ' + path); return r.text()
}

const SQL = await initSqlJs()
type Value = string | number | null
export type SQLInputValue = Value
/** node:sqlite viết trên sql.js */
export class DatabaseSync {
  private db = new SQL.Database()
  exec(sql: string) { this.db.exec(sql) }
  prepare(sql: string) {
    const rows = (p: Value[]) => { const s = this.db.prepare(sql), out: object[] = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()) } finally { s.free() } return out }
    return {
      all: (...p: Value[]) => rows(p),
      get: (...p: Value[]) => rows(p)[0],
      run: (...p: Value[]) => { this.db.run(sql, p); return { changes: this.db.getRowsModified(), lastInsertRowid: this.db.exec('SELECT last_insert_rowid()')[0].values[0][0] } },
    }
  }
}

/* cookie: trình duyệt không cho mã đọc Set-Cookie, nên giữ phiên trong biến */
let sid = ''
export const getCookie = () => sid
export const setCookie = (_: unknown, _name: string, v: string) => { sid = v }
export const serveStatic = () => (_: unknown, next: () => Promise<void>) => next()
export class WebSocketServer {}
export class PageAgentCore {}
export class PageController {}

// node:sqlite viết trên sql.js. Dữ liệu giữ trong trình duyệt của người xem (IndexedDB), không gửi đi đâu
import initSqlJs from 'sql.js/dist/sql-wasm-inline.js'
import { keep, load } from './keep.ts'

const SQL = await initSqlJs(), saved = await load('db')
type V = string | number | null
export type SQLInputValue = V
export class DatabaseSync {
  private db = new SQL.Database(saved as Uint8Array | undefined); private timer = 0; private busy = false
  exec(sql: string) { this.db.exec(sql); if (sql.startsWith('BEGIN')) this.busy = true; if (/^(COMMIT|ROLLBACK)/.test(sql)) { this.busy = false; this.later() } }
  // export() đóng mọi giao dịch và đặt lại PRAGMA, nên chỉ chạy lúc rảnh
  private later() { clearTimeout(this.timer); this.timer = window.setTimeout(() => { if (this.busy) return this.later(); keep('db', this.db.export()); this.db.exec('PRAGMA foreign_keys = ON') }, 250) }
  prepare(sql: string) {
    const rows = (p: V[]) => { const s = this.db.prepare(sql), out: object[] = []; try { s.bind(p); while (s.step()) out.push(s.getAsObject()) } finally { s.free() } return out }
    return { all: (...p: V[]) => rows(p), get: (...p: V[]) => rows(p)[0], run: (...p: V[]) => { this.db.run(sql, p); this.later(); return { changes: this.db.getRowsModified(), lastInsertRowid: this.db.exec('SELECT last_insert_rowid()')[0].values[0][0] } } }
  }
}

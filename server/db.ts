import { DatabaseSync, type SQLInputValue } from 'node:sqlite'

export type Row = Record<string, any>
export const db = new DatabaseSync(process.env.DB_PATH ?? `${process.env.DATA_DIR ?? './data'}/treyorder.db`)
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, pass TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS shops (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL UNIQUE REFERENCES users ON DELETE CASCADE, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '', logo TEXT NOT NULL DEFAULT '', open INTEGER NOT NULL DEFAULT 1,
  theme TEXT NOT NULL, menu TEXT NOT NULL, ship TEXT NOT NULL, pay TEXT NOT NULL, themed INTEGER NOT NULL DEFAULT 0, order_no INTEGER NOT NULL DEFAULT 1000, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS old_slugs (slug TEXT PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops ON DELETE CASCADE, title TEXT NOT NULL, handle TEXT NOT NULL, body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft', images TEXT NOT NULL DEFAULT '[]', options TEXT NOT NULL DEFAULT '[]', created_at INTEGER NOT NULL, UNIQUE(shop_id, handle));
CREATE TABLE IF NOT EXISTS variants (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products ON DELETE CASCADE, opts TEXT NOT NULL DEFAULT '[]', price INTEGER NOT NULL, compare INTEGER NOT NULL DEFAULT 0,
  sku TEXT NOT NULL DEFAULT '', track INTEGER NOT NULL DEFAULT 1, stock INTEGER NOT NULL DEFAULT 0, pos INTEGER NOT NULL DEFAULT 0, UNIQUE(product_id, opts));
CREATE TABLE IF NOT EXISTS collections (id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops ON DELETE CASCADE, title TEXT NOT NULL, handle TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, UNIQUE(shop_id, handle));
CREATE TABLE IF NOT EXISTS collection_products (collection_id INTEGER NOT NULL REFERENCES collections ON DELETE CASCADE, product_id INTEGER NOT NULL REFERENCES products ON DELETE CASCADE, pos INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(collection_id, product_id));
CREATE TABLE IF NOT EXISTS pages (id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops ON DELETE CASCADE, title TEXT NOT NULL, handle TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', visible INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, UNIQUE(shop_id, handle));
CREATE TABLE IF NOT EXISTS discounts (id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops ON DELETE CASCADE, code TEXT NOT NULL, kind TEXT NOT NULL, value INTEGER NOT NULL DEFAULT 0, min INTEGER NOT NULL DEFAULT 0,
  max_uses INTEGER NOT NULL DEFAULT 0, used INTEGER NOT NULL DEFAULT 0, ends_at INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, UNIQUE(shop_id, code));
CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops ON DELETE CASCADE, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, UNIQUE(shop_id, phone));
CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops ON DELETE CASCADE, no INTEGER NOT NULL, token TEXT NOT NULL UNIQUE, req TEXT NOT NULL, customer_id INTEGER REFERENCES customers ON DELETE SET NULL,
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', address TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', subtotal INTEGER NOT NULL, discount INTEGER NOT NULL, code TEXT NOT NULL DEFAULT '', discount_id INTEGER,
  ship INTEGER NOT NULL, ship_name TEXT NOT NULL, total INTEGER NOT NULL, pay TEXT NOT NULL, paid INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'open', step TEXT NOT NULL DEFAULT 'new', tracking TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, UNIQUE(shop_id, no), UNIQUE(shop_id, req));
CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders ON DELETE CASCADE, product_id INTEGER, variant_id INTEGER, title TEXT NOT NULL, variant TEXT NOT NULL, image TEXT NOT NULL, sku TEXT NOT NULL, price INTEGER NOT NULL, qty INTEGER NOT NULL, tracked INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders ON DELETE CASCADE, text TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS visits (shop_id INTEGER NOT NULL REFERENCES shops ON DELETE CASCADE, day TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(shop_id, day));
CREATE INDEX IF NOT EXISTS i_orders ON orders(shop_id, created_at); CREATE INDEX IF NOT EXISTS i_items ON order_items(order_id); CREATE INDEX IF NOT EXISTS i_variants ON variants(product_id);
`)
type P = SQLInputValue
export const all = (sql: string, ...p: P[]) => db.prepare(sql).all(...p) as Row[]
export const get = (sql: string, ...p: P[]) => db.prepare(sql).get(...p) as Row | undefined
export const run = (sql: string, ...p: P[]) => db.prepare(sql).run(...p)
export const insert = (sql: string, ...p: P[]) => Number(run(sql, ...p).lastInsertRowid)
let deep = 0
/** Ghi nhiều bảng cùng lúc: lỗi giữa chừng thì không có gì thay đổi. fn phải chạy đồng bộ */
export function tx<T>(fn: () => T): T {
  if (deep) return fn()
  db.exec('BEGIN IMMEDIATE'); deep++
  try { const r = fn(); db.exec('COMMIT'); return r } catch (e) { db.exec('ROLLBACK'); throw e } finally { deep-- }
}

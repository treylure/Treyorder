import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

export const DATA_DIR = process.env.DATA_DIR || './data'
mkdirSync(join(DATA_DIR, 'uploads'), { recursive: true })

const raw = new DatabaseSync(process.env.DB_PATH || join(DATA_DIR, 'treyorder.db'))
raw.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, phone TEXT UNIQUE NOT NULL, name TEXT NOT NULL, pass TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id), created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS shops (
  id INTEGER PRIMARY KEY, owner_id INTEGER UNIQUE NOT NULL REFERENCES users(id), slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL, kind TEXT NOT NULL, slogan TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '',
  hours TEXT NOT NULL DEFAULT '', sign_bg TEXT NOT NULL, sign_fg TEXT NOT NULL, sign_font TEXT NOT NULL,
  ship_fee INTEGER NOT NULL DEFAULT 15000, free_ship_min INTEGER NOT NULL DEFAULT 0,
  is_open INTEGER NOT NULL DEFAULT 1, cover TEXT NOT NULL DEFAULT '', logo TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops(id), name TEXT NOT NULL,
  category TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', art TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS variants (
  id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id), name TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0), stock INTEGER NOT NULL CHECK (stock >= 0), active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS vouchers (
  id INTEGER PRIMARY KEY, shop_id INTEGER REFERENCES shops(id), code TEXT UNIQUE NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('percent','amount','ship')), value INTEGER NOT NULL,
  max_discount INTEGER NOT NULL DEFAULT 0, min_spend INTEGER NOT NULL DEFAULT 0, quantity INTEGER NOT NULL,
  live_only INTEGER NOT NULL DEFAULT 0, ends_at INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS cart (
  id INTEGER PRIMARY KEY, sid TEXT NOT NULL, variant_id INTEGER NOT NULL REFERENCES variants(id),
  qty INTEGER NOT NULL CHECK (qty > 0), note TEXT NOT NULL DEFAULT '', live_id INTEGER,
  UNIQUE (sid, variant_id, note)
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), shop_id INTEGER NOT NULL REFERENCES shops(id),
  status TEXT NOT NULL DEFAULT 'new', name TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL, pay TEXT NOT NULL,
  subtotal INTEGER NOT NULL, discount INTEGER NOT NULL, ship INTEGER NOT NULL, total INTEGER NOT NULL,
  voucher_id INTEGER REFERENCES vouchers(id), live_id INTEGER, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), product_id INTEGER NOT NULL, variant_id INTEGER NOT NULL,
  product_name TEXT NOT NULL, variant_name TEXT NOT NULL, price INTEGER NOT NULL, qty INTEGER NOT NULL, note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY, order_item_id INTEGER UNIQUE NOT NULL REFERENCES order_items(id), product_id INTEGER NOT NULL REFERENCES products(id),
  user_id INTEGER NOT NULL REFERENCES users(id), stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  body TEXT NOT NULL DEFAULT '', reply TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS lives (
  id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops(id), title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled', starts_at INTEGER NOT NULL, pinned_id INTEGER, peak INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS agent_actions (
  id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), sid TEXT NOT NULL, kind TEXT NOT NULL, payload TEXT NOT NULL,
  summary TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS place_reviews (
  place_id TEXT NOT NULL, area TEXT NOT NULL, user_id INTEGER NOT NULL REFERENCES users(id), stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  body TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, PRIMARY KEY (place_id, user_id)
);
CREATE TABLE IF NOT EXISTS place_claims (
  id INTEGER PRIMARY KEY, place_id TEXT NOT NULL, area TEXT NOT NULL, place_name TEXT NOT NULL, address TEXT NOT NULL, tel TEXT NOT NULL, lat REAL NOT NULL, lng REAL NOT NULL,
  shop_id INTEGER NOT NULL REFERENCES shops(id), code TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS i_products_shop ON products(shop_id);
CREATE INDEX IF NOT EXISTS i_variants_product ON variants(product_id);
CREATE INDEX IF NOT EXISTS i_orders_shop ON orders(shop_id, created_at);
CREATE INDEX IF NOT EXISTS i_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS i_reviews_product ON reviews(product_id);
`)

// Cơ sở dữ liệu tạo từ bản trước chưa có các cột này
const has = new Set((raw.prepare('PRAGMA table_info(shops)').all() as { name: string }[]).map((c) => c.name))
for (const [c, type] of [['logo', "TEXT NOT NULL DEFAULT ''"], ['cover', "TEXT NOT NULL DEFAULT ''"], ['area', 'TEXT'], ['lat', 'REAL'], ['lng', 'REAL'], ['place_id', 'TEXT']]) if (!has.has(c)) raw.exec(`ALTER TABLE shops ADD COLUMN ${c} ${type}`)
if (!(raw.prepare('PRAGMA table_info(place_reviews)').all() as { name: string }[]).some((c) => c.name === 'image')) raw.exec("ALTER TABLE place_reviews ADD COLUMN image TEXT NOT NULL DEFAULT ''")
raw.exec('CREATE UNIQUE INDEX IF NOT EXISTS i_shops_place ON shops(place_id)')

export type Row = Record<string, any>
export const all = (sql: string, ...p: SQLInputValue[]) => raw.prepare(sql).all(...p) as Row[]
export const get = (sql: string, ...p: SQLInputValue[]) => raw.prepare(sql).get(...p) as Row | undefined
export const run = (sql: string, ...p: SQLInputValue[]) => {
  const r = raw.prepare(sql).run(...p)
  return { id: Number(r.lastInsertRowid), changes: Number(r.changes) }
}
export function tx<T>(fn: () => T): T {
  raw.exec('BEGIN IMMEDIATE')
  try {
    const out = fn()
    raw.exec('COMMIT')
    return out
  } catch (e) {
    raw.exec('ROLLBACK')
    throw e
  }
}

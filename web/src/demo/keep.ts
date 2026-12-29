// Kho nhỏ trên IndexedDB. Trình duyệt chặn thì vẫn chạy, chỉ là tải lại trang sẽ mất
const open = new Promise<IDBDatabase | null>((ok) => { try { const r = indexedDB.open('treyorder', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null) } catch { ok(null) } })
const ask = async <T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => { const d = await open; if (!d) return undefined; return new Promise<T | undefined>((ok) => { try { const r = f(d.transaction('kv', mode).objectStore('kv')); r.onsuccess = () => ok(r.result); r.onerror = () => ok(undefined) } catch { ok(undefined) } }) }
export const load = (k: string) => ask('readonly', (s) => s.get(k)) as Promise<unknown>
export const keep = (k: string, v: unknown) => ask('readwrite', (s) => s.put(v, k))
export const keys = async () => ((await ask('readonly', (s) => s.getAllKeys())) ?? []) as string[]

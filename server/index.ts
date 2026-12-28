import type { Server } from 'node:http'
import { serve } from '@hono/node-server'
import { app, userFromCookie } from './app.ts'
import { attachLive } from './live.ts'
import { llm } from './agents.ts'
import { get } from './db.ts'
import { missing } from './legal.ts'
import { seed } from './seed.ts'

const wantSeed = process.env.SEED_DEMO ? process.env.SEED_DEMO === '1' : process.env.NODE_ENV !== 'production'
if (wantSeed && !get('SELECT 1 FROM users LIMIT 1')) { seed(); console.log('Đã tạo dữ liệu mẫu') }
const port = Number(process.env.PORT) || 8787
const server = serve({ fetch: app.fetch, port }, () => console.log(`Treyorder: http://localhost:${port}  |  AI: ${llm.key ? llm.model : 'bộ luật có sẵn (chưa có LLM_API_KEY)'}`))
const need = missing()
if (process.env.NODE_ENV === 'production' && need.length) console.warn(`Chưa khai thông tin chủ sàn: ${need.join(', ')}. Xem PHAP-LY.md trước khi mở cho khách`)
attachLive(server as Server, userFromCookie)

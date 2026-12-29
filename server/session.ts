import type { Context } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'
import { MONTH } from './shop.ts'
// Bản xem thử thay tệp này bằng web/src/demo/session.ts
export const readSession = (c: Context) => getCookie(c, 'sid') ?? ''
export const writeSession = (c: Context, t: string) => setCookie(c, 'sid', t, { httpOnly: true, sameSite: 'Lax', path: '/', secure: process.env.NODE_ENV === 'production', maxAge: t ? MONTH / 1000 : 0 })
export const ip = (c: Context): string => (process.env.TRUST_PROXY ? c.req.header('x-forwarded-for')?.split(',').at(-1)?.trim() : undefined) ?? (c.env as any)?.incoming?.socket?.remoteAddress ?? 'local'

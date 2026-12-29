import { keep, load } from './keep.ts'
let sid = ((await load('sid')) as string | undefined) ?? ''
export const readSession = () => sid
export const writeSession = (_: unknown, t: string) => { sid = t; keep('sid', t) }
export const ip = () => 'demo'

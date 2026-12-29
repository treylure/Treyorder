import { app } from '../../../server/app.ts'
;(globalThis as any).demoApi = (path: string, init: RequestInit) => app.request(path, init)

import { keep, keys, load } from './keep.ts'
const urls: Map<string, string> = ((globalThis as any).demoFiles = new Map())
const add = (n: string, b: Uint8Array) => urls.set('/uploads/' + n, URL.createObjectURL(new Blob([b as BlobPart])))
for (const k of await keys()) if (k.startsWith('f:')) add(k.slice(2), (await load(k)) as Uint8Array)
export const saveFile = async (n: string, b: Uint8Array) => { add(n, b); await keep('f:' + n, b) }

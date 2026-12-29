import { mkdir, writeFile } from 'node:fs/promises'
export const UPLOADS = `${process.env.DATA_DIR ?? './data'}/uploads`
export async function saveFile(name: string, b: Uint8Array) { await mkdir(UPLOADS, { recursive: true }); await writeFile(`${UPLOADS}/${name}`, b) }

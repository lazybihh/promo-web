import { resolve } from 'node:path'

const data = resolve(process.env.DATA_DIR || 'data')
export const media = resolve(data, 'media')
export const thumbs = resolve(data, 'thumbs')

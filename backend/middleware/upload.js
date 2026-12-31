import multer from 'multer'

export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10e6, files: 1 } })

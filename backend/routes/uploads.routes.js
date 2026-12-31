import { upload } from '../middleware/upload.js'
import { saveUpload } from '../services/uploads.service.js'

export function registerUploadRoutes(app) {
  app.post('/api/admin/uploads', upload.single('file'), async (req, res) => res.json(await saveUpload(req.file?.buffer)))
}

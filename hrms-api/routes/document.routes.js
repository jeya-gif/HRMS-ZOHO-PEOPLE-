import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import * as documentController from '../controllers/document.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { roleMiddleware } from '../middlewares/role.middleware.js';
import config from '../config/index.js';

const uploadDir = documentController.ensureUploadDir();
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const router = Router();

router.use(authMiddleware);

router.post('/upload', upload.single('file'), documentController.upload);
router.get('/my', documentController.getMy);
router.get('/all', roleMiddleware('Admin', 'HR'), documentController.getAll);
router.delete('/:id', roleMiddleware('Admin', 'HR'), documentController.remove);

export default router;

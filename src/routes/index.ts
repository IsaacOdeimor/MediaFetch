import { Router, type Router as RouterType } from 'express';
import { downloadController } from '../controllers/downloadController';

const router: RouterType = Router();

// Download endpoint (TikTok only)
router.post('/download/tiktok', (req, res) => downloadController.download(req, res));

// Status endpoints
router.get('/download/status/:downloadId', (req, res) => downloadController.getStatus(req, res));
router.get('/downloads', (req, res) => downloadController.getAll(req, res));

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;

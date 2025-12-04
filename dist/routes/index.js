"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const downloadController_1 = require("../controllers/downloadController");
const router = (0, express_1.Router)();
// Download endpoint (TikTok only)
router.post('/download/tiktok', (req, res) => downloadController_1.downloadController.download(req, res));
// Status endpoints
router.get('/download/status/:downloadId', (req, res) => downloadController_1.downloadController.getStatus(req, res));
router.get('/downloads', (req, res) => downloadController_1.downloadController.getAll(req, res));
// Health check
router.get('/health', (req, res) => {
    res.json({
        success: true,
        status: 'API is running',
        timestamp: new Date().toISOString(),
    });
});
exports.default = router;
//# sourceMappingURL=index.js.map
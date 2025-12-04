"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.downloadController = exports.DownloadController = void 0;
const downloadQueue_1 = require("../utils/downloadQueue");
const helpers_1 = require("../utils/helpers");
const tiktokDownloader_1 = require("../services/tiktokDownloader");
class DownloadController {
    async download(req, res) {
        try {
            const { url, quality = 'high', format = 'mp4' } = req.body;
            // Validate URL
            if (!url || !(0, helpers_1.isValidUrl)(url)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid URL provided',
                });
                return;
            }
            // Check if TikTok URL
            if (!url.toLowerCase().includes('tiktok.com')) {
                res.status(400).json({
                    success: false,
                    error: 'Only TikTok URLs are supported',
                });
                return;
            }
            // Add to queue
            const downloadId = downloadQueue_1.downloadQueue.addTask(url, quality, format);
            const status = downloadQueue_1.downloadQueue.getStatus(downloadId);
            res.status(202).json({
                success: true,
                downloadId,
                status,
                message: 'Download queued successfully',
            });
            // Start download in background if resources available
            if (downloadQueue_1.downloadQueue.canStartNewDownload()) {
                this.processDownload(downloadId, url);
            }
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({
                success: false,
                error: errorMessage,
            });
        }
    }
    async getStatus(req, res) {
        try {
            const { downloadId } = req.params;
            const status = downloadQueue_1.downloadQueue.getStatus(downloadId);
            if (!status) {
                res.status(404).json({
                    success: false,
                    error: 'Download not found',
                });
                return;
            }
            res.json({
                success: true,
                status,
            });
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({
                success: false,
                error: errorMessage,
            });
        }
    }
    async getAll(req, res) {
        try {
            const tasks = downloadQueue_1.downloadQueue.getAllTasks();
            const statuses = tasks.map(task => downloadQueue_1.downloadQueue.getStatus(task.id));
            res.json({
                success: true,
                total: tasks.length,
                downloads: statuses,
            });
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({
                success: false,
                error: errorMessage,
            });
        }
    }
    async processDownload(downloadId, url) {
        try {
            const task = downloadQueue_1.downloadQueue.getTask(downloadId);
            if (!task)
                return;
            const quality = task.quality;
            const format = task.format;
            await tiktokDownloader_1.tiktokDownloader.download(url, downloadId, quality, format);
        }
        catch (error) {
            console.error(`Download failed for ${downloadId}:`, error);
        }
    }
}
exports.DownloadController = DownloadController;
exports.downloadController = new DownloadController();
//# sourceMappingURL=downloadController.js.map
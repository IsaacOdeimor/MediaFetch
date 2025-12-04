"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.downloadQueue = void 0;
const helpers_1 = require("./helpers");
class DownloadQueue {
    constructor(maxConcurrent = 3) {
        this.queue = new Map();
        this.statusMap = new Map();
        this.activeDownloads = new Set();
        this.maxConcurrent = 3;
        this.maxConcurrent = maxConcurrent;
    }
    addTask(url, quality = 'high', format = 'mp4') {
        const downloadId = (0, helpers_1.generateDownloadId)();
        const platform = (0, helpers_1.extractPlatform)(url);
        if (!platform) {
            throw new Error('Unsupported platform');
        }
        const task = {
            id: downloadId,
            platform,
            url,
            quality,
            format,
            createdAt: new Date(),
            status: 'pending',
        };
        const status = {
            id: downloadId,
            platform,
            status: 'pending',
            progress: 0,
        };
        this.queue.set(downloadId, task);
        this.statusMap.set(downloadId, status);
        return downloadId;
    }
    getStatus(downloadId) {
        return this.statusMap.get(downloadId) || null;
    }
    updateStatus(downloadId, updates) {
        const status = this.statusMap.get(downloadId);
        if (status) {
            this.statusMap.set(downloadId, { ...status, ...updates });
        }
    }
    markAsStarted(downloadId) {
        const task = this.queue.get(downloadId);
        if (task) {
            task.status = 'downloading';
            task.startedAt = new Date();
            this.queue.set(downloadId, task);
            this.activeDownloads.add(downloadId);
            this.updateStatus(downloadId, { status: 'downloading' });
        }
    }
    markAsCompleted(downloadId, filename, filesize) {
        const task = this.queue.get(downloadId);
        if (task) {
            task.status = 'completed';
            task.completedAt = new Date();
            this.queue.set(downloadId, task);
            this.activeDownloads.delete(downloadId);
            this.updateStatus(downloadId, {
                status: 'completed',
                progress: 100,
                filename,
                filesize,
            });
        }
    }
    markAsFailed(downloadId, error) {
        const task = this.queue.get(downloadId);
        if (task) {
            task.status = 'failed';
            task.error = error;
            this.queue.set(downloadId, task);
            this.activeDownloads.delete(downloadId);
            this.updateStatus(downloadId, {
                status: 'failed',
                error,
            });
        }
    }
    getTask(downloadId) {
        return this.queue.get(downloadId) || null;
    }
    getPendingTasks() {
        return Array.from(this.queue.values())
            .filter(task => task.status === 'pending')
            .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    }
    canStartNewDownload() {
        return this.activeDownloads.size < this.maxConcurrent;
    }
    getAllTasks() {
        return Array.from(this.queue.values());
    }
    setProgress(downloadId, progress) {
        this.updateStatus(downloadId, { progress });
    }
}
exports.downloadQueue = new DownloadQueue(parseInt(process.env.MAX_CONCURRENT_DOWNLOADS || '3', 10));
//# sourceMappingURL=downloadQueue.js.map
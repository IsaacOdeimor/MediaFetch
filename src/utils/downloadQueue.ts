import { DownloadTaskQueue, DownloadStatus } from '../types/index';
import { generateDownloadId, extractPlatform } from './helpers';

class DownloadQueue {
  private queue: Map<string, DownloadTaskQueue> = new Map();
  private statusMap: Map<string, DownloadStatus> = new Map();
  private activeDownloads: Set<string> = new Set();
  private maxConcurrent: number = 3;

  constructor(maxConcurrent: number = 3) {
    this.maxConcurrent = maxConcurrent;
  }

  addTask(url: string, quality: 'low' | 'medium' | 'high' = 'high', format: 'mp4' | 'webm' = 'mp4'): string {
    const downloadId = generateDownloadId();
    const platform = extractPlatform(url);

    if (!platform) {
      throw new Error('Unsupported platform');
    }

    const task: DownloadTaskQueue = {
      id: downloadId,
      platform,
      url,
      quality,
      format,
      createdAt: new Date(),
      status: 'pending',
    };

    const status: DownloadStatus = {
      id: downloadId,
      platform,
      status: 'pending',
      progress: 0,
    };

    this.queue.set(downloadId, task);
    this.statusMap.set(downloadId, status);

    return downloadId;
  }

  getStatus(downloadId: string): DownloadStatus | null {
    return this.statusMap.get(downloadId) || null;
  }

  updateStatus(downloadId: string, updates: Partial<DownloadStatus>): void {
    const status = this.statusMap.get(downloadId);
    if (status) {
      this.statusMap.set(downloadId, { ...status, ...updates });
    }
  }

  markAsStarted(downloadId: string): void {
    const task = this.queue.get(downloadId);
    if (task) {
      task.status = 'downloading';
      task.startedAt = new Date();
      this.queue.set(downloadId, task);
      this.activeDownloads.add(downloadId);
      this.updateStatus(downloadId, { status: 'downloading' });
    }
  }

  markAsCompleted(downloadId: string, filename: string, filesize: number): void {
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

  markAsFailed(downloadId: string, error: string): void {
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

  getTask(downloadId: string): DownloadTaskQueue | null {
    return this.queue.get(downloadId) || null;
  }

  getPendingTasks(): DownloadTaskQueue[] {
    return Array.from(this.queue.values())
      .filter(task => task.status === 'pending')
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  canStartNewDownload(): boolean {
    return this.activeDownloads.size < this.maxConcurrent;
  }

  getAllTasks(): DownloadTaskQueue[] {
    return Array.from(this.queue.values());
  }

  setProgress(downloadId: string, progress: number): void {
    this.updateStatus(downloadId, { progress });
  }
}

export const downloadQueue = new DownloadQueue(
  parseInt(process.env.MAX_CONCURRENT_DOWNLOADS || '3', 10)
);

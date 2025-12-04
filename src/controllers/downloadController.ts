import { Request, Response } from 'express';
import { DownloadRequest, DownloadResponse } from '../types/index';
import { downloadQueue } from '../utils/downloadQueue';
import { isValidUrl } from '../utils/helpers';
import { tiktokDownloader } from '../services/tiktokDownloader';

export class DownloadController {
  async download(req: Request, res: Response): Promise<void> {
    try {
      const { url, quality = 'high', format = 'mp4' } = req.body as DownloadRequest;

      // Validate URL
      if (!url || !isValidUrl(url)) {
        res.status(400).json({
          success: false,
          error: 'Invalid URL provided',
        } as DownloadResponse);
        return;
      }

      // Check if TikTok URL
      if (!url.toLowerCase().includes('tiktok.com')) {
        res.status(400).json({
          success: false,
          error: 'Only TikTok URLs are supported',
        } as DownloadResponse);
        return;
      }

      // Add to queue
      const downloadId = downloadQueue.addTask(url, quality, format);
      const status = downloadQueue.getStatus(downloadId);

      res.status(202).json({
        success: true,
        downloadId,
        status,
        message: 'Download queued successfully',
      } as DownloadResponse);

      // Start download in background if resources available
      if (downloadQueue.canStartNewDownload()) {
        this.processDownload(downloadId, url);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({
        success: false,
        error: errorMessage,
      } as DownloadResponse);
    }
  }

  async getStatus(req: Request, res: Response): Promise<void> {
    try {
      const { downloadId } = req.params;

      const status = downloadQueue.getStatus(downloadId);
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
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({
        success: false,
        error: errorMessage,
      });
    }
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const tasks = downloadQueue.getAllTasks();
      const statuses = tasks.map(task => downloadQueue.getStatus(task.id));

      res.json({
        success: true,
        total: tasks.length,
        downloads: statuses,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({
        success: false,
        error: errorMessage,
      });
    }
  }

  private async processDownload(downloadId: string, url: string): Promise<void> {
    try {
      const task = downloadQueue.getTask(downloadId);
      if (!task) return;

      const quality = task.quality;
      const format = task.format as 'mp4' | 'mp3' | 'webm';

      await tiktokDownloader.download(url, downloadId, quality, format);
    } catch (error) {
      console.error(`Download failed for ${downloadId}:`, error);
    }
  }
}

export const downloadController = new DownloadController();

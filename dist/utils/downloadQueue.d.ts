import { DownloadTaskQueue, DownloadStatus } from '../types/index';
declare class DownloadQueue {
    private queue;
    private statusMap;
    private activeDownloads;
    private maxConcurrent;
    constructor(maxConcurrent?: number);
    addTask(url: string, quality?: 'low' | 'medium' | 'high', format?: 'mp4' | 'webm'): string;
    getStatus(downloadId: string): DownloadStatus | null;
    updateStatus(downloadId: string, updates: Partial<DownloadStatus>): void;
    markAsStarted(downloadId: string): void;
    markAsCompleted(downloadId: string, filename: string, filesize: number): void;
    markAsFailed(downloadId: string, error: string): void;
    getTask(downloadId: string): DownloadTaskQueue | null;
    getPendingTasks(): DownloadTaskQueue[];
    canStartNewDownload(): boolean;
    getAllTasks(): DownloadTaskQueue[];
    setProgress(downloadId: string, progress: number): void;
}
export declare const downloadQueue: DownloadQueue;
export {};
//# sourceMappingURL=downloadQueue.d.ts.map
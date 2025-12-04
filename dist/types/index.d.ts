export interface DownloadRequest {
    url: string;
    quality?: 'low' | 'medium' | 'high';
    format?: 'mp4' | 'webm';
}
export interface DownloadResponse {
    success: boolean;
    downloadId: string;
    status: DownloadStatus;
    url?: string;
    message?: string;
    error?: string;
}
export interface DownloadStatus {
    id: string;
    platform: 'tiktok' | 'instagram' | 'facebook';
    status: 'pending' | 'downloading' | 'completed' | 'failed';
    progress: number;
    filename?: string;
    filesize?: number;
    downloadedAt?: Date;
    error?: string;
}
export interface VideoMetadata {
    title?: string;
    duration?: number;
    author?: string;
    thumbnail?: string;
    description?: string;
}
export interface DownloadTaskQueue {
    id: string;
    platform: 'tiktok' | 'instagram' | 'facebook';
    url: string;
    quality: 'low' | 'medium' | 'high';
    format: 'mp4' | 'webm';
    createdAt: Date;
    startedAt?: Date;
    completedAt?: Date;
    status: 'pending' | 'downloading' | 'completed' | 'failed';
    error?: string;
}
//# sourceMappingURL=index.d.ts.map
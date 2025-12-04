export declare class TikTokDownloader {
    download(url: string, downloadId: string, quality?: 'low' | 'medium' | 'high', format?: 'mp4' | 'mp3' | 'webm'): Promise<string>;
    private tryTikwmApiWithAudio;
    private trySsstikApi;
    private extractVideoId;
    private downloadFile;
}
export declare const tiktokDownloader: TikTokDownloader;
//# sourceMappingURL=tiktokDownloader.d.ts.map
export declare class InstagramDownloader {
    download(url: string, downloadId: string, quality?: 'low' | 'medium' | 'high'): Promise<string>;
    private trySnapinstApi;
    private tryFastdlApi;
    private tryIgramApi;
    private extractPostId;
    private downloadFile;
}
export declare const instagramDownloader: InstagramDownloader;
//# sourceMappingURL=instagramDownloader.d.ts.map
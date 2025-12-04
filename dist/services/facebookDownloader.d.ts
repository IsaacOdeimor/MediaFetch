export declare class FacebookDownloader {
    download(url: string, downloadId: string, quality?: 'low' | 'medium' | 'high'): Promise<string>;
    private tryFdownApi;
    private tryGetfvidApi;
    private extractVideoId;
    private downloadFile;
}
export declare const facebookDownloader: FacebookDownloader;
//# sourceMappingURL=facebookDownloader.d.ts.map
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.instagramDownloader = exports.InstagramDownloader = void 0;
const axios_1 = __importDefault(require("axios"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const downloadQueue_1 = require("../utils/downloadQueue");
const helpers_1 = require("../utils/helpers");
const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR || './downloads';
if (!fs.existsSync(DOWNLOAD_DIR)) {
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}
class InstagramDownloader {
    async download(url, downloadId, quality = 'high') {
        try {
            downloadQueue_1.downloadQueue.markAsStarted(downloadId);
            const postId = this.extractPostId(url);
            // Try multiple API services
            let downloadUrl = await this.trySnapinstApi(url);
            if (!downloadUrl) {
                downloadUrl = await this.tryFastdlApi(url);
            }
            if (!downloadUrl) {
                downloadUrl = await this.tryIgramApi(url);
            }
            if (!downloadUrl) {
                throw new Error('Could not fetch media. Please try again later.');
            }
            const isVideo = downloadUrl.includes('.mp4') || !downloadUrl.includes('.jpg');
            const ext = isVideo ? 'mp4' : 'jpg';
            const filename = await this.downloadFile(downloadUrl, `instagram_${postId}_${Date.now()}.${ext}`, downloadId);
            downloadQueue_1.downloadQueue.markAsCompleted(downloadId, filename, 0);
            return filename;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            downloadQueue_1.downloadQueue.markAsFailed(downloadId, errorMessage);
            throw error;
        }
    }
    async trySnapinstApi(url) {
        try {
            const response = await axios_1.default.post('https://snapinsta.app/api/ajaxSearch', new URLSearchParams({
                q: url,
                t: 'media',
                lang: 'en',
            }), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Origin': 'https://snapinsta.app',
                    'Referer': 'https://snapinsta.app/',
                },
                timeout: 15000,
            });
            if (response.data?.data) {
                const html = response.data.data;
                // Look for download links
                const videoMatch = html.match(/href="([^"]+)"[^>]*>.*?Download/i);
                if (videoMatch) {
                    return videoMatch[1].replace(/&amp;/g, '&');
                }
                // Try to find any media URL
                const urlMatch = html.match(/https:\/\/[^"'\s]+(?:\.mp4|\.jpg)[^"'\s]*/i);
                if (urlMatch) {
                    return urlMatch[0].replace(/&amp;/g, '&');
                }
            }
            return null;
        }
        catch (error) {
            console.log('Snapinsta API failed, trying alternative...');
            return null;
        }
    }
    async tryFastdlApi(url) {
        try {
            const response = await axios_1.default.post('https://fastdl.app/api/convert', { url: url }, {
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Origin': 'https://fastdl.app',
                },
                timeout: 15000,
            });
            if (response.data?.url) {
                return response.data.url;
            }
            if (response.data?.medias?.[0]?.url) {
                return response.data.medias[0].url;
            }
            return null;
        }
        catch (error) {
            console.log('Fastdl API failed, trying alternative...');
            return null;
        }
    }
    async tryIgramApi(url) {
        try {
            const response = await axios_1.default.get(`https://api.instafinsta.com/v1/media?url=${encodeURIComponent(url)}`, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                },
                timeout: 15000,
            });
            if (response.data?.video_url) {
                return response.data.video_url;
            }
            if (response.data?.image_url) {
                return response.data.image_url;
            }
            return null;
        }
        catch (error) {
            console.log('Igram API failed');
            return null;
        }
    }
    extractPostId(url) {
        const patterns = [
            /\/p\/([A-Za-z0-9_-]+)/,
            /\/reel\/([A-Za-z0-9_-]+)/,
            /\/reels\/([A-Za-z0-9_-]+)/,
            /\/tv\/([A-Za-z0-9_-]+)/,
            /\/stories\/[^/]+\/(\d+)/,
        ];
        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match)
                return match[1];
        }
        return `post_${Date.now()}`;
    }
    async downloadFile(downloadUrl, filename, downloadId) {
        const sanitized = (0, helpers_1.sanitizeFilename)(filename);
        const filepath = path.join(DOWNLOAD_DIR, sanitized);
        const response = await axios_1.default.get(downloadUrl, {
            responseType: 'stream',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Referer': 'https://www.instagram.com/',
            },
            timeout: 60000,
        });
        const totalSize = parseInt(response.headers['content-length'], 10) || 0;
        let downloadedSize = 0;
        return new Promise((resolve, reject) => {
            const file = fs.createWriteStream(filepath);
            response.data.on('data', (chunk) => {
                downloadedSize += chunk.length;
                const progress = totalSize > 0 ? Math.round((downloadedSize / totalSize) * 100) : 50;
                downloadQueue_1.downloadQueue.setProgress(downloadId, Math.min(progress, 99));
            });
            response.data.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve(sanitized);
            });
            file.on('error', (err) => {
                fs.unlink(filepath, () => { });
                reject(err);
            });
            response.data.on('error', reject);
        });
    }
}
exports.InstagramDownloader = InstagramDownloader;
exports.instagramDownloader = new InstagramDownloader();
//# sourceMappingURL=instagramDownloader.js.map
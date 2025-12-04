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
exports.tiktokDownloader = exports.TikTokDownloader = void 0;
const axios_1 = __importDefault(require("axios"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const downloadQueue_1 = require("../utils/downloadQueue");
const helpers_1 = require("../utils/helpers");
const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR || './downloads';
// Ensure download directory exists
if (!fs.existsSync(DOWNLOAD_DIR)) {
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}
class TikTokDownloader {
    async download(url, downloadId, quality = 'high', format = 'mp4') {
        try {
            downloadQueue_1.downloadQueue.markAsStarted(downloadId);
            const videoId = this.extractVideoId(url);
            if (!videoId) {
                throw new Error('Invalid TikTok URL');
            }
            // Try to get media URLs
            const mediaData = await this.tryTikwmApiWithAudio(url);
            let downloadUrl = null;
            let ext = format;
            if (format === 'mp3' && mediaData?.music) {
                // Download audio only
                downloadUrl = mediaData.music;
            }
            else {
                // Download video
                downloadUrl = mediaData?.hdplay || mediaData?.play || null;
                if (!downloadUrl) {
                    downloadUrl = await this.trySsstikApi(url);
                }
                ext = 'mp4';
            }
            if (!downloadUrl) {
                throw new Error('Could not fetch media. The video may be private or unavailable.');
            }
            const filename = await this.downloadFile(downloadUrl, `tiktok_${videoId}_${Date.now()}.${ext}`, downloadId);
            downloadQueue_1.downloadQueue.markAsCompleted(downloadId, filename, 0);
            return filename;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            downloadQueue_1.downloadQueue.markAsFailed(downloadId, errorMessage);
            throw error;
        }
    }
    async tryTikwmApiWithAudio(url) {
        try {
            const response = await axios_1.default.post('https://www.tikwm.com/api/', new URLSearchParams({
                url: url,
                count: '12',
                cursor: '0',
                web: '1',
                hd: '1'
            }), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Accept': 'application/json',
                },
                timeout: 15000,
            });
            const data = response.data?.data;
            if (!data)
                return null;
            const fixUrl = (u) => {
                if (!u)
                    return undefined;
                if (u.startsWith('/'))
                    return 'https://www.tikwm.com' + u;
                if (!u.startsWith('http'))
                    return 'https://www.tikwm.com' + u;
                return u;
            };
            return {
                hdplay: fixUrl(data.hdplay),
                play: fixUrl(data.play),
                music: fixUrl(data.music_info?.play || data.music)
            };
        }
        catch (error) {
            console.log('tikwm API failed, trying alternative...');
            return null;
        }
    }
    async trySsstikApi(url) {
        try {
            // First get the page to extract any tokens
            const pageResponse = await axios_1.default.get('https://ssstik.io/en', {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                },
                timeout: 10000,
            });
            // Extract tt token from page
            const ttMatch = pageResponse.data.match(/tt:'([^']+)'/);
            const tt = ttMatch ? ttMatch[1] : '';
            const response = await axios_1.default.post('https://ssstik.io/abc?url=dl', new URLSearchParams({
                id: url,
                locale: 'en',
                tt: tt,
            }), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Origin': 'https://ssstik.io',
                    'Referer': 'https://ssstik.io/en',
                },
                timeout: 15000,
            });
            // Extract download link from HTML response
            const downloadMatch = response.data.match(/href="(https:\/\/[^"]+\.mp4[^"]*)"/);
            if (downloadMatch) {
                return downloadMatch[1].replace(/&amp;/g, '&');
            }
            return null;
        }
        catch (error) {
            console.log('ssstik API failed');
            return null;
        }
    }
    extractVideoId(url) {
        // Handle various TikTok URL formats
        const patterns = [
            /video\/(\d+)/,
            /\/v\/(\d+)/,
            /tiktok\.com\/@[\w.-]+\/video\/(\d+)/,
        ];
        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match)
                return match[1];
        }
        // For shortened URLs, generate a random ID
        if (url.includes('vm.tiktok.com') || url.includes('vt.tiktok.com')) {
            return `short_${Date.now()}`;
        }
        return `video_${Date.now()}`;
    }
    async downloadFile(downloadUrl, filename, downloadId) {
        const sanitized = (0, helpers_1.sanitizeFilename)(filename);
        const filepath = path.join(DOWNLOAD_DIR, sanitized);
        const response = await axios_1.default.get(downloadUrl, {
            responseType: 'stream',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Referer': 'https://www.tiktok.com/',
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
exports.TikTokDownloader = TikTokDownloader;
exports.tiktokDownloader = new TikTokDownloader();
//# sourceMappingURL=tiktokDownloader.js.map
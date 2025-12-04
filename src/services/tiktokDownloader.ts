import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { downloadQueue } from '../utils/downloadQueue';
import { sanitizeFilename } from '../utils/helpers';

const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR || './downloads';

// Ensure download directory exists
if (!fs.existsSync(DOWNLOAD_DIR)) {
  fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

export class TikTokDownloader {
  async download(
    url: string,
    downloadId: string,
    quality: 'low' | 'medium' | 'high' = 'high',
    format: 'mp4' | 'mp3' | 'webm' = 'mp4'
  ): Promise<string> {
    try {
      downloadQueue.markAsStarted(downloadId);

      const videoId = this.extractVideoId(url);
      if (!videoId) {
        throw new Error('Invalid TikTok URL');
      }

      // Try to get media URLs
      const mediaData = await this.tryTikwmApiWithAudio(url);

      let downloadUrl: string | null = null;
      let ext = format;

      if (format === 'mp3' && mediaData?.music) {
        // Download audio only
        downloadUrl = mediaData.music;
      } else {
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

      const filename = await this.downloadFile(
        downloadUrl,
        `tiktok_${videoId}_${Date.now()}.${ext}`,
        downloadId
      );

      downloadQueue.markAsCompleted(downloadId, filename, 0);
      return filename;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      downloadQueue.markAsFailed(downloadId, errorMessage);
      throw error;
    }
  }


  private async tryTikwmApiWithAudio(url: string): Promise<{ hdplay?: string; play?: string; music?: string } | null> {
    try {
      const response = await axios.post(
        'https://www.tikwm.com/api/',
        new URLSearchParams({
          url: url,
          count: '12',
          cursor: '0',
          web: '1',
          hd: '1'
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json',
          },
          timeout: 15000,
        }
      );

      const data = response.data?.data;
      if (!data) return null;

      const fixUrl = (u: string | undefined): string | undefined => {
        if (!u) return undefined;
        if (u.startsWith('/')) return 'https://www.tikwm.com' + u;
        if (!u.startsWith('http')) return 'https://www.tikwm.com' + u;
        return u;
      };

      return {
        hdplay: fixUrl(data.hdplay),
        play: fixUrl(data.play),
        music: fixUrl(data.music_info?.play || data.music)
      };
    } catch (error) {
      console.log('tikwm API failed, trying alternative...');
      return null;
    }
  }

  private async trySsstikApi(url: string): Promise<string | null> {
    try {
      // First get the page to extract any tokens
      const pageResponse = await axios.get('https://ssstik.io/en', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: 10000,
      });

      // Extract tt token from page
      const ttMatch = pageResponse.data.match(/tt:'([^']+)'/);
      const tt = ttMatch ? ttMatch[1] : '';

      const response = await axios.post(
        'https://ssstik.io/abc?url=dl',
        new URLSearchParams({
          id: url,
          locale: 'en',
          tt: tt,
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Origin': 'https://ssstik.io',
            'Referer': 'https://ssstik.io/en',
          },
          timeout: 15000,
        }
      );

      // Extract download link from HTML response
      const downloadMatch = response.data.match(/href="(https:\/\/[^"]+\.mp4[^"]*)"/);
      if (downloadMatch) {
        return downloadMatch[1].replace(/&amp;/g, '&');
      }

      return null;
    } catch (error) {
      console.log('ssstik API failed');
      return null;
    }
  }


  private extractVideoId(url: string): string | null {
    // Handle various TikTok URL formats
    const patterns = [
      /video\/(\d+)/,
      /\/v\/(\d+)/,
      /tiktok\.com\/@[\w.-]+\/video\/(\d+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    // For shortened URLs, generate a random ID
    if (url.includes('vm.tiktok.com') || url.includes('vt.tiktok.com')) {
      return `short_${Date.now()}`;
    }

    return `video_${Date.now()}`;
  }

  private async downloadFile(
    downloadUrl: string,
    filename: string,
    downloadId: string
  ): Promise<string> {
    const sanitized = sanitizeFilename(filename);
    const filepath = path.join(DOWNLOAD_DIR, sanitized);

    const response = await axios.get(downloadUrl, {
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

      response.data.on('data', (chunk: Buffer) => {
        downloadedSize += chunk.length;
        const progress = totalSize > 0 ? Math.round((downloadedSize / totalSize) * 100) : 50;
        downloadQueue.setProgress(downloadId, Math.min(progress, 99));
      });

      response.data.pipe(file);

      file.on('finish', () => {
        file.close();
        resolve(sanitized);
      });

      file.on('error', (err) => {
        fs.unlink(filepath, () => {});
        reject(err);
      });

      response.data.on('error', reject);
    });
  }
}

export const tiktokDownloader = new TikTokDownloader();

/**
 * VideoDL - Auto-download on completion
 */

class VideoDownloader {
    constructor() {
        this.apiUrl = window.location.origin + '/api';
        this.downloads = new Map();
        this.pollingIntervals = new Map();
        this.init();
    }

    init() {
        this.form = document.getElementById('downloadForm');
        this.urlInput = document.getElementById('videoUrl');
        this.submitBtn = document.getElementById('submitBtn');
        this.platformBadge = document.getElementById('platformBadge');
        this.downloadsList = document.getElementById('downloadsList');
        this.clearAllBtn = document.getElementById('clearAllBtn');
        this.toastContainer = document.getElementById('toastContainer');

        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.clearAllBtn.addEventListener('click', () => this.clearAll());
        
        // Platform detection on input
        this.urlInput.addEventListener('input', () => {
            const platform = this.detectPlatform(this.urlInput.value);
            this.platformBadge.className = 'platform-badge';
            if (platform) {
                this.platformBadge.textContent = platform;
                this.platformBadge.classList.add('show', platform);
            }
        });

        this.loadFromStorage();
        this.render();
    }

    detectPlatform(url) {
        if (!url) return null;
        const u = url.toLowerCase();
        if (u.includes('tiktok.com')) return 'tiktok';
        return null;
    }

    async handleSubmit(e) {
        e.preventDefault();
        const url = this.urlInput.value.trim();
        const quality = document.getElementById('quality').value;
        const format = document.getElementById('format').value;

        if (!url) return;

        const platform = this.detectPlatform(url);
        if (!platform) {
            this.toast('Please enter a valid TikTok link', 'error');
            return;
        }

        this.setLoading(true);

        try {
            const res = await fetch(`${this.apiUrl}/download/${platform}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, quality, format })
            });

            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'Download failed');

            this.downloads.set(data.downloadId, data.status);
            this.startPolling(data.downloadId);
            this.form.reset();
            this.platformBadge.className = 'platform-badge';
            this.toast('Processing your video...', 'info');
            this.render();
            this.save();

        } catch (err) {
            this.toast(err.message, 'error');
        } finally {
            this.setLoading(false);
        }
    }


    setLoading(loading) {
        this.submitBtn.classList.toggle('loading', loading);
        this.submitBtn.disabled = loading;
    }

    startPolling(id) {
        if (this.pollingIntervals.has(id)) {
            clearInterval(this.pollingIntervals.get(id));
        }

        const interval = setInterval(async () => {
            try {
                const res = await fetch(`${this.apiUrl}/download/status/${id}`);
                const data = await res.json();

                if (data.success) {
                    this.downloads.set(id, data.status);
                    this.render();
                    this.save();

                    if (data.status.status === 'completed') {
                        clearInterval(interval);
                        this.pollingIntervals.delete(id);
                        
                        // AUTO-DOWNLOAD: Trigger download automatically
                        this.triggerDownload(data.status.filename);
                        this.toast('Download complete!', 'success');
                    }

                    if (data.status.status === 'failed') {
                        clearInterval(interval);
                        this.pollingIntervals.delete(id);
                        this.toast('Download failed: ' + (data.status.error || 'Unknown error'), 'error');
                    }
                }
            } catch (err) {
                console.error('Polling error:', err);
            }
        }, 2000);

        this.pollingIntervals.set(id, interval);
    }

    triggerDownload(filename) {
        if (!filename) return;
        const link = document.createElement('a');
        link.href = `/downloads/${filename}`;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    render() {
        const hasDownloads = this.downloads.size > 0;
        this.clearAllBtn.style.display = hasDownloads ? 'block' : 'none';

        if (!hasDownloads) {
            this.downloadsList.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/>
                        <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    <p>No downloads yet</p>
                </div>
            `;
            return;
        }

        this.downloadsList.innerHTML = Array.from(this.downloads.values())
            .reverse()
            .map(s => this.card(s))
            .join('');
    }


    card(s) {
        const tiktokIcon = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>';

        const statusText = { pending: 'Waiting...', downloading: 'Downloading...', completed: 'Completed', failed: 'Failed' };

        // Progress section for downloading state
        const progress = s.status === 'downloading' ? `
            <div class="card-progress">
                <div class="progress-bar"><div class="progress-fill" style="width:${s.progress || 0}%"></div></div>
                <div class="progress-text">${s.progress || 0}%</div>
            </div>
        ` : '';

        // Action buttons
        const downloadBtn = s.status === 'completed' ? `
            <button class="btn-icon primary" onclick="app.triggerDownload('${s.filename}')" title="Download">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </button>
        ` : '';

        const deleteBtn = `
            <button class="btn-icon delete" onclick="app.remove('${s.id}')" title="Remove">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
        `;

        return `
            <div class="download-card">
                <div class="card-icon tiktok">${tiktokIcon}</div>
                <div class="card-info">
                    <div class="card-title">TikTok ${s.filename?.endsWith('.mp3') ? 'Audio' : 'Video'}</div>
                    <div class="card-meta">
                        <span class="status"><span class="status-dot ${s.status}"></span>${statusText[s.status]}</span>
                        ${s.filename ? `<span>• ${s.filename.endsWith('.mp3') ? 'MP3' : 'MP4'}</span>` : ''}
                    </div>
                </div>
                ${progress}
                <div class="card-actions">
                    ${downloadBtn}
                    ${deleteBtn}
                </div>
            </div>
        `;
    }

    remove(id) {
        this.downloads.delete(id);
        if (this.pollingIntervals.has(id)) {
            clearInterval(this.pollingIntervals.get(id));
            this.pollingIntervals.delete(id);
        }
        this.render();
        this.save();
    }

    clearAll() {
        this.pollingIntervals.forEach(i => clearInterval(i));
        this.pollingIntervals.clear();
        this.downloads.clear();
        this.render();
        this.save();
    }

    save() {
        localStorage.setItem('videodl', JSON.stringify(Array.from(this.downloads.values())));
    }

    loadFromStorage() {
        try {
            const data = JSON.parse(localStorage.getItem('videodl') || '[]');
            data.forEach(s => {
                this.downloads.set(s.id, s);
                if (s.status === 'pending' || s.status === 'downloading') {
                    this.startPolling(s.id);
                }
            });
        } catch (e) {}
    }

    toast(msg, type = 'info') {
        const t = document.createElement('div');
        t.className = `toast ${type}`;
        t.innerHTML = `<span class="toast-msg">${msg}</span><span class="toast-close" onclick="this.parentElement.remove()">×</span>`;
        this.toastContainer.appendChild(t);
        setTimeout(() => t.remove(), type === 'error' ? 6000 : 4000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new VideoDownloader();
});

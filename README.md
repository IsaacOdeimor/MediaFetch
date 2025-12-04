# MediaFetch - TikTok Video Downloader

Download TikTok videos without watermarks. Get video (MP4) or audio (MP3) instantly.

![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)
![License](https://img.shields.io/badge/License-ISC-blue)

## Features

- ✅ Download TikTok videos without watermark
- ✅ Extract audio as MP3
- ✅ High quality downloads
- ✅ Simple REST API
- ✅ Modern web interface
- ✅ No account required

## Quick Start

```bash
# Clone the repository
git clone https://github.com/IsaacOdeimor/MediaFetch.git
cd MediaFetch

# Install dependencies
pnpm install

# Start development server
pnpm run dev
```

Visit `http://localhost:3000` to use the web interface.

## Public API

Use our API to download TikTok videos programmatically.

### Endpoint

```
POST /api/download/tiktok
```

### Request

```json
{
  "url": "https://www.tiktok.com/@username/video/1234567890",
  "quality": "high",
  "format": "mp4"
}
```

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `url` | string | Yes | TikTok video URL |
| `quality` | string | No | `high`, `medium`, or `low` (default: `high`) |
| `format` | string | No | `mp4`, `mp3`, or `webm` (default: `mp4`) |


### Response

```json
{
  "success": true,
  "downloadId": "abc123-def456",
  "status": {
    "id": "abc123-def456",
    "status": "pending",
    "progress": 0,
    "platform": "tiktok"
  }
}
```

### Check Download Status

```
GET /api/download/status/:downloadId
```

**Response:**

```json
{
  "success": true,
  "status": {
    "id": "abc123-def456",
    "status": "completed",
    "progress": 100,
    "filename": "tiktok_1234567890_1699999999.mp4"
  }
}
```

### Download the File

Once status is `completed`, download the file:

```
GET /downloads/{filename}
```

## Usage Examples

### cURL

```bash
# Start download
curl -X POST http://localhost:3000/api/download/tiktok \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.tiktok.com/@user/video/123", "format": "mp4"}'

# Check status
curl http://localhost:3000/api/download/status/YOUR_DOWNLOAD_ID

# Download file
curl -O http://localhost:3000/downloads/YOUR_FILENAME.mp4
```

### JavaScript

```javascript
async function downloadTikTok(url, format = 'mp4') {
  // Start download
  const response = await fetch('/api/download/tiktok', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, format })
  });
  
  const { downloadId } = await response.json();
  
  // Poll for completion
  let status;
  do {
    await new Promise(r => setTimeout(r, 2000));
    const res = await fetch(`/api/download/status/${downloadId}`);
    status = (await res.json()).status;
  } while (status.status === 'pending' || status.status === 'downloading');
  
  // Download file
  if (status.status === 'completed') {
    window.location.href = `/downloads/${status.filename}`;
  }
}
```

### Python

```python
import requests
import time

def download_tiktok(url, format='mp4'):
    # Start download
    response = requests.post('http://localhost:3000/api/download/tiktok', json={
        'url': url,
        'format': format
    })
    download_id = response.json()['downloadId']
    
    # Poll for completion
    while True:
        status = requests.get(f'http://localhost:3000/api/download/status/{download_id}').json()['status']
        if status['status'] in ['completed', 'failed']:
            break
        time.sleep(2)
    
    # Download file
    if status['status'] == 'completed':
        file = requests.get(f"http://localhost:3000/downloads/{status['filename']}")
        with open(status['filename'], 'wb') as f:
            f.write(file.content)
        print(f"Downloaded: {status['filename']}")

download_tiktok('https://www.tiktok.com/@user/video/123')
```


## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/download/tiktok` | Start a TikTok download |
| `GET` | `/api/download/status/:id` | Check download status |
| `GET` | `/api/downloads` | List all downloads |
| `GET` | `/api/health` | Health check |
| `GET` | `/downloads/:filename` | Download completed file |

## Status Values

| Status | Description |
|--------|-------------|
| `pending` | Download queued |
| `downloading` | Download in progress |
| `completed` | Download finished |
| `failed` | Download failed |

## Environment Variables

Create a `.env` file:

```env
PORT=3000
NODE_ENV=development
DOWNLOAD_DIR=./downloads
MAX_CONCURRENT_DOWNLOADS=3
```

## Scripts

```bash
pnpm run dev      # Start development server
pnpm run build    # Build for production
pnpm run start    # Start production server
pnpm run lint     # Run linter
pnpm run format   # Format code
```

## Tech Stack

- **Runtime:** Node.js 18+
- **Language:** TypeScript
- **Framework:** Express.js
- **Package Manager:** pnpm

## Deployment

### Railway

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=https://github.com/IsaacOdeimor/MediaFetch)

1. Click the button above
2. Set environment variables
3. Deploy!

### Manual

```bash
pnpm install
pnpm run build
pnpm run start
```

## License

ISC License - see [LICENSE](LICENSE) file.

## Author

**Isaac Odeimor**

- GitHub: [@IsaacOdeimor](https://github.com/IsaacOdeimor)
- Email: isaacodeimor83@gmail.com
- WhatsApp: [+234 904 136 8361](https://wa.me/2349041368361)

---

⭐ Star this repo if you find it useful!

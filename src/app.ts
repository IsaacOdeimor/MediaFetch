import express, { Express } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { requestLogger, errorHandler, validateJSON } from './middleware/index';
import routes from './routes/index';

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(requestLogger);
app.use(validateJSON);

// Serve static files
app.use(express.static(path.join(__dirname, '../public')));

// Serve downloaded files with proper headers for browser download
const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR || './downloads';
app.use('/downloads', express.static(path.resolve(DOWNLOAD_DIR), {
  setHeaders: (res, filePath) => {
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(filePath)}"`);
    // Set content type based on file extension
    if (filePath.endsWith('.mp3')) {
      res.setHeader('Content-Type', 'audio/mpeg');
    } else if (filePath.endsWith('.webm')) {
      res.setHeader('Content-Type', 'video/webm');
    } else {
      res.setHeader('Content-Type', 'video/mp4');
    }
  }
}));

// Routes
app.use('/api', routes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Social Media Video Downloader API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      downloadTikTok: 'POST /api/download/tiktok',
      downloadInstagram: 'POST /api/download/instagram',
      downloadFacebook: 'POST /api/download/facebook',
      getStatus: 'GET /api/download/status/:downloadId',
      getAllDownloads: 'GET /api/downloads',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path,
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${NODE_ENV}`);
  console.log(`📂 Download directory: ${process.env.DOWNLOAD_DIR || './downloads'}\n`);
});

export default app;

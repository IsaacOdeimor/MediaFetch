"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const index_1 = require("./middleware/index");
const index_2 = __importDefault(require("./routes/index"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
// Middleware
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ limit: '10mb', extended: true }));
app.use(index_1.requestLogger);
app.use(index_1.validateJSON);
// Serve static files
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
// Serve downloaded files with proper headers for browser download
const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR || './downloads';
app.use('/downloads', express_1.default.static(path_1.default.resolve(DOWNLOAD_DIR), {
    setHeaders: (res, filePath) => {
        res.setHeader('Content-Disposition', `attachment; filename="${path_1.default.basename(filePath)}"`);
        // Set content type based on file extension
        if (filePath.endsWith('.mp3')) {
            res.setHeader('Content-Type', 'audio/mpeg');
        }
        else if (filePath.endsWith('.webm')) {
            res.setHeader('Content-Type', 'video/webm');
        }
        else {
            res.setHeader('Content-Type', 'video/mp4');
        }
    }
}));
// Routes
app.use('/api', index_2.default);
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
app.use(index_1.errorHandler);
// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Environment: ${NODE_ENV}`);
    console.log(`📂 Download directory: ${process.env.DOWNLOAD_DIR || './downloads'}\n`);
});
exports.default = app;
//# sourceMappingURL=app.js.map
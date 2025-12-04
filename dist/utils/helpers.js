"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sleep = exports.sanitizeFilename = exports.extractPlatform = exports.isValidUrl = exports.generateDownloadId = void 0;
const uuid_1 = require("uuid");
const generateDownloadId = () => {
    return (0, uuid_1.v4)();
};
exports.generateDownloadId = generateDownloadId;
const isValidUrl = (url) => {
    try {
        new URL(url);
        return true;
    }
    catch {
        return false;
    }
};
exports.isValidUrl = isValidUrl;
const extractPlatform = (url) => {
    const urlLower = url.toLowerCase();
    if (urlLower.includes('tiktok.com')) {
        return 'tiktok';
    }
    else if (urlLower.includes('instagram.com')) {
        return 'instagram';
    }
    else if (urlLower.includes('facebook.com')) {
        return 'facebook';
    }
    return null;
};
exports.extractPlatform = extractPlatform;
const sanitizeFilename = (filename) => {
    return filename
        .replace(/[/\\?%*:|"<>]/g, '_')
        .substring(0, 255)
        .trim();
};
exports.sanitizeFilename = sanitizeFilename;
const sleep = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
};
exports.sleep = sleep;
//# sourceMappingURL=helpers.js.map
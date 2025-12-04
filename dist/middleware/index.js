"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateJSON = exports.requestLogger = exports.errorHandler = void 0;
const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        error: err.message || 'Internal server error',
    });
};
exports.errorHandler = errorHandler;
const requestLogger = (req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
};
exports.requestLogger = requestLogger;
const validateJSON = (req, res, next) => {
    if (req.is('application/json')) {
        next();
    }
    else if (req.method === 'POST' || req.method === 'PUT') {
        res.status(400).json({
            success: false,
            error: 'Content-Type must be application/json',
        });
    }
    else {
        next();
    }
};
exports.validateJSON = validateJSON;
//# sourceMappingURL=index.js.map
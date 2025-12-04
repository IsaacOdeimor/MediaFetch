import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction): void => {
  console.error('Error:', err);

  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
};

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
};

export const validateJSON = (req: Request, res: Response, next: NextFunction): void => {
  if (req.is('application/json')) {
    next();
  } else if (req.method === 'POST' || req.method === 'PUT') {
    res.status(400).json({
      success: false,
      error: 'Content-Type must be application/json',
    });
  } else {
    next();
  }
};

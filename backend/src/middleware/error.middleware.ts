import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';

export function errorMiddleware(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    return next(err);
  }

  // 1. Multer Errors
  if (err instanceof MulterError) {
    let message = 'File upload failed';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded file exceeds the maximum allowed size limit';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = `Unexpected upload field '${err.field}'. Expected form field 'image'.`;
    } else {
      message = err.message;
    }

    res.status(400).json({
      success: false,
      message,
      code: err.code,
    });
    return;
  }

  // 2. Zod Validation Errors
  if (err instanceof ZodError) {
    const issues = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));

    res.status(400).json({
      success: false,
      message: 'Input validation failed',
      details: issues,
    });
    return;
  }

  // 3. JWT Authentication Errors
  if (err instanceof TokenExpiredError) {
    res.status(401).json({
      success: false,
      message: 'Authorization token has expired. Please log in again.',
    });
    return;
  }

  if (err instanceof JsonWebTokenError) {
    res.status(401).json({
      success: false,
      message: 'Invalid authorization token',
      details: err.message,
    });
    return;
  }

  // 4. Custom status errors or generic 500
  const statusCode =
    typeof err.statusCode === 'number' && err.statusCode >= 400 && err.statusCode < 600
      ? err.statusCode
      : 500;

  const message = err.message || 'An internal server error occurred';

  if (statusCode >= 500) {
    console.error(`[Server Error ${statusCode}]:`, err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
}

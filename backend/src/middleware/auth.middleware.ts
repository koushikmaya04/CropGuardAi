import { Request, Response, NextFunction } from 'express';
import { authService, AuthPayload } from '../services/auth.service';

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    res.status(401).json({
      success: false,
      message: 'Access denied. No authorization token provided.',
    });
    return;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    res.status(401).json({
      success: false,
      message: 'Access denied. Invalid token format. Expected: Bearer <token>',
    });
    return;
  }

  const token = parts[1];

  try {
    const payload = authService.verifyToken(token);
    req.user = payload;
    next();
  } catch (error: any) {
    res.status(401).json({
      success: false,
      message: 'Access denied. Invalid or expired authorization token.',
      details: error.message,
    });
  }
}

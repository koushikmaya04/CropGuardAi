import { Request, Response, NextFunction } from 'express';
import { authService, AuthService } from '../services/auth.service';

export class AuthController {
  constructor(private authSvc: AuthService = authService) {}

  register = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { name, email, password } = req.body;
      const result = await this.authSvc.register({ name, email, password });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email, password } = req.body;
      const result = await this.authSvc.login({ email, password });

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  getProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const profile = await this.authSvc.getProfile(userId);
      res.status(200).json({
        success: true,
        message: 'User profile retrieved successfully',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  };

  logout = (req: Request, res: Response): void => {
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  };
}

export const authController = new AuthController();

import { Request, Response, NextFunction } from 'express';
import { dashboardService, DashboardService } from '../services/dashboard.service';

export class DashboardController {
  constructor(private dashboardSvc: DashboardService = dashboardService) {}

  getStats = async (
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

      const stats = await this.dashboardSvc.getDashboardStats(userId);
      res.status(200).json({
        success: true,
        message: 'Dashboard statistics retrieved successfully',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };
}

export const dashboardController = new DashboardController();

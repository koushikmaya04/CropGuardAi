import { Request, Response, NextFunction } from 'express';
import { detectionService, DetectionService } from '../services/detection.service';
import { predictionRepository, PredictionRepository } from '../repositories/prediction.repository';

export class DetectionController {
  constructor(
    private detectionSvc: DetectionService = detectionService,
    private predictionRepo: PredictionRepository = predictionRepository
  ) {}

  predict = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required for prediction',
        });
        return;
      }

      if (!req.file) {
        res.status(400).json({
          success: false,
          message:
            'No image file uploaded. Please upload an image file using form field "image".',
        });
        return;
      }

      const result = await this.detectionSvc.detectDisease(
        userId,
        req.file.path,
        req.file.originalname
      );

      res.status(200).json({
        success: true,
        message: 'Crop disease detection analysis completed successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  getHistory = async (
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

      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;

      const historyData = await this.predictionRepo.findByUserId(userId, page, limit);

      // Reshape each prediction to match the PredictionResult frontend interface
      const shaped = historyData.predictions.map((p: any) => ({
        id: p.id,
        predictedClass: p.predictedClass,
        confidenceScore: Number(p.confidenceScore || 0),
        imagePath: p.imagePath,
        createdAt: p.createdAt,
        topPredictions: p.topPredictions || [],
        diseaseInfo: p.disease
          ? {
              id: p.disease.id,
              className: p.disease.className,
              cropName: p.disease.cropName,
              diseaseName: p.disease.diseaseName,
              isHealthy: p.disease.isHealthy,
              description: p.disease.description || '',
              symptoms: p.disease.symptoms || [],
              causes: p.disease.causes || '',
              treatment: p.disease.treatment || [],
              prevention: p.disease.prevention || [],
              severity: p.disease.severity || 'unknown',
              affectedParts: p.disease.affectedParts || [],
            }
          : {
              id: '',
              className: p.predictedClass || 'Unknown',
              cropName: 'Unknown',
              diseaseName: p.predictedClass || 'Unknown',
              isHealthy: false,
              description: '',
              symptoms: [],
              causes: '',
              treatment: [],
              prevention: [],
              severity: 'unknown',
              affectedParts: [],
            },
      }));

      res.status(200).json({
        success: true,
        message: 'Prediction history retrieved successfully',
        data: {
          predictions: shaped,
          total: historyData.total,
          page: historyData.page,
          limit: historyData.limit,
          totalPages: historyData.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getHistoryById = async (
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

      const { id } = req.params;
      const p = await this.predictionRepo.findById(id);

      if (!p) {
        res.status(404).json({
          success: false,
          message: `Prediction record with ID '${id}' was not found`,
        });
        return;
      }

      if (p.userId !== userId) {
        res.status(403).json({
          success: false,
          message: 'Forbidden: You do not have permission to view this prediction record',
        });
        return;
      }

      // Shape the response
      const shaped = {
        id: p.id,
        predictedClass: p.predictedClass,
        confidenceScore: Number(p.confidenceScore || 0),
        imagePath: p.imagePath,
        createdAt: p.createdAt,
        topPredictions: p.topPredictions || [],
        diseaseInfo: p.disease
          ? {
              id: p.disease.id,
              className: p.disease.className,
              cropName: p.disease.cropName,
              diseaseName: p.disease.diseaseName,
              isHealthy: p.disease.isHealthy,
              description: p.disease.description || '',
              symptoms: p.disease.symptoms || [],
              causes: p.disease.causes || '',
              treatment: p.disease.treatment || [],
              prevention: p.disease.prevention || [],
              severity: p.disease.severity || 'unknown',
              affectedParts: p.disease.affectedParts || [],
            }
          : {
              id: '',
              className: p.predictedClass || 'Unknown',
              cropName: 'Unknown',
              diseaseName: p.predictedClass || 'Unknown',
              isHealthy: false,
              description: '',
              symptoms: [],
              causes: '',
              treatment: [],
              prevention: [],
              severity: 'unknown',
              affectedParts: [],
            },
      };

      res.status(200).json({
        success: true,
        message: 'Prediction record retrieved successfully',
        data: shaped,
      });
    } catch (error) {
      next(error);
    }
  };
}

export const detectionController = new DetectionController();

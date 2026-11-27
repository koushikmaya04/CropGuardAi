import { Request, Response, NextFunction } from 'express';
import { diseaseService, DiseaseService } from '../services/disease.service';

export class DiseaseController {
  constructor(private diseaseSvc: DiseaseService = diseaseService) {}

  getAllDiseases = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const diseases = await this.diseaseSvc.getAllDiseases();
      res.status(200).json({
        success: true,
        message: 'Diseases catalog retrieved successfully',
        data: diseases,
      });
    } catch (error) {
      next(error);
    }
  };

  getDiseaseById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const disease = await this.diseaseSvc.getDiseaseById(id);
      res.status(200).json({
        success: true,
        message: 'Disease detail retrieved successfully',
        data: disease,
      });
    } catch (error) {
      next(error);
    }
  };
}

export const diseaseController = new DiseaseController();

import { diseaseRepository, DiseaseRepository } from '../repositories/disease.repository';
import { Disease } from '../db/schema';

export class DiseaseService {
  constructor(private diseaseRepo: DiseaseRepository = diseaseRepository) {}

  async getAllDiseases(): Promise<Disease[]> {
    return this.diseaseRepo.findAll();
  }

  async getDiseaseById(id: string): Promise<Disease> {
    const disease = await this.diseaseRepo.findById(id);
    if (!disease) {
      const error: any = new Error(`Disease with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }
    return disease;
  }

  async getDiseaseByClassName(className: string): Promise<Disease> {
    const disease = await this.diseaseRepo.findByClassName(className);
    if (!disease) {
      const error: any = new Error(`Disease for class '${className}' not found`);
      error.statusCode = 404;
      throw error;
    }
    return disease;
  }

  async getCropList(): Promise<string[]> {
    return this.diseaseRepo.getAllCropNames();
  }
}

export const diseaseService = new DiseaseService();

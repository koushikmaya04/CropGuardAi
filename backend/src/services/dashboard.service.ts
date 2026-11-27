import { predictionRepository, PredictionRepository } from '../repositories/prediction.repository';

export interface DashboardStats {
  totalPredictions: number;
  healthyCount: number;
  diseaseCount: number;
  healthyPercentage: number;
  mostCommonDisease: string | null;
  recentPredictions: any[];
}

export class DashboardService {
  constructor(
    private predictionRepo: PredictionRepository = predictionRepository
  ) {}

  async getDashboardStats(userId: string): Promise<DashboardStats> {
    const stats = await this.predictionRepo.getStatsByUserId(userId);
    const rawRecent = await this.predictionRepo.getRecentByUserId(userId, 5);

    // Fetch user recent predictions to compute most common disease
    const historySample = await this.predictionRepo.getRecentByUserId(userId, 100);
    const diseaseFrequency: Record<string, number> = {};

    for (const item of historySample) {
      const cls = item.predictedClass;
      const isHealthy =
        item.isHealthy === true ||
        (cls && cls.toLowerCase().includes('healthy'));

      if (cls && !isHealthy) {
        diseaseFrequency[cls] = (diseaseFrequency[cls] || 0) + 1;
      }
    }

    let mostCommonDisease: string | null = null;
    let maxCount = 0;

    for (const [className, count] of Object.entries(diseaseFrequency)) {
      if (count > maxCount) {
        maxCount = count;
        mostCommonDisease = className
          .replace(/___/g, ' - ')
          .replace(/_/g, ' ');
      }
    }

    const healthyPercentage =
      stats.total > 0
        ? Math.round((stats.healthyCount / stats.total) * 100 * 10) / 10
        : 0;

    // Shape recent predictions to match the frontend PredictionResult interface
    const recentPredictions = rawRecent.map((p: any) => ({
      id: p.id,
      predictedClass: p.predictedClass,
      confidenceScore: Number(p.confidenceScore || 0),
      imagePath: p.imagePath,
      createdAt: p.createdAt,
      topPredictions: p.topPredictions || [],
      diseaseInfo: {
        className: p.predictedClass || 'Unknown',
        cropName: p.cropName || 'Unknown',
        diseaseName: p.diseaseName || p.predictedClass || 'Unknown',
        isHealthy: p.isHealthy === true || (p.predictedClass && p.predictedClass.toLowerCase().includes('healthy')),
        description: '',
        symptoms: [],
        causes: '',
        treatment: [],
        prevention: [],
        severity: 'unknown',
        affectedParts: [],
      },
    }));

    return {
      totalPredictions: stats.total,
      healthyCount: stats.healthyCount,
      diseaseCount: stats.diseaseCount,
      healthyPercentage,
      mostCommonDisease,
      recentPredictions,
    };
  }
}

export const dashboardService = new DashboardService();

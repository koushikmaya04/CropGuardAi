import { eq, desc, sql } from 'drizzle-orm';
import { db } from '../db';
import { predictions, diseases, Prediction, NewPrediction } from '../db/schema';

export class PredictionRepository {
  async createPrediction(data: NewPrediction): Promise<Prediction> {
    const [prediction] = await db.insert(predictions).values(data).returning();
    return prediction;
  }

  async findByUserId(
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ predictions: any[]; total: number; page: number; limit: number; totalPages: number }> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.max(1, Math.min(100, limit));
    const offset = (safePage - 1) * safeLimit;

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(predictions)
      .where(eq(predictions.userId, userId));

    const total = Number(countResult?.count || 0);

    const results = await db
      .select({
        id: predictions.id,
        userId: predictions.userId,
        diseaseId: predictions.diseaseId,
        imagePath: predictions.imagePath,
        imageOriginalName: predictions.imageOriginalName,
        predictedClass: predictions.predictedClass,
        confidenceScore: predictions.confidenceScore,
        topPredictions: predictions.topPredictions,
        rawResult: predictions.rawResult,
        predictionStatus: predictions.predictionStatus,
        createdAt: predictions.createdAt,
        disease: {
          id: diseases.id,
          className: diseases.className,
          cropName: diseases.cropName,
          diseaseName: diseases.diseaseName,
          isHealthy: diseases.isHealthy,
          severity: diseases.severity,
          treatment: diseases.treatment,
          prevention: diseases.prevention,
        },
      })
      .from(predictions)
      .leftJoin(diseases, eq(predictions.diseaseId, diseases.id))
      .where(eq(predictions.userId, userId))
      .orderBy(desc(predictions.createdAt))
      .limit(safeLimit)
      .offset(offset);

    return {
      predictions: results,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit) || 1,
    };
  }

  async findById(id: string): Promise<any | undefined> {
    const [result] = await db
      .select({
        id: predictions.id,
        userId: predictions.userId,
        diseaseId: predictions.diseaseId,
        imagePath: predictions.imagePath,
        imageOriginalName: predictions.imageOriginalName,
        predictedClass: predictions.predictedClass,
        confidenceScore: predictions.confidenceScore,
        topPredictions: predictions.topPredictions,
        rawResult: predictions.rawResult,
        predictionStatus: predictions.predictionStatus,
        createdAt: predictions.createdAt,
        disease: diseases,
      })
      .from(predictions)
      .leftJoin(diseases, eq(predictions.diseaseId, diseases.id))
      .where(eq(predictions.id, id))
      .limit(1);

    return result;
  }

  async getStatsByUserId(
    userId: string
  ): Promise<{ total: number; diseaseCount: number; healthyCount: number }> {
    const userPredictions = await db
      .select({
        id: predictions.id,
        predictedClass: predictions.predictedClass,
        isHealthy: diseases.isHealthy,
      })
      .from(predictions)
      .leftJoin(diseases, eq(predictions.diseaseId, diseases.id))
      .where(eq(predictions.userId, userId));

    const total = userPredictions.length;
    let healthyCount = 0;
    let diseaseCount = 0;

    for (const p of userPredictions) {
      if (
        p.isHealthy === true ||
        (p.predictedClass && p.predictedClass.toLowerCase().includes('healthy'))
      ) {
        healthyCount++;
      } else {
        diseaseCount++;
      }
    }

    return { total, diseaseCount, healthyCount };
  }

  async getRecentByUserId(userId: string, limit: number = 5): Promise<any[]> {
    return db
      .select({
        id: predictions.id,
        userId: predictions.userId,
        diseaseId: predictions.diseaseId,
        imagePath: predictions.imagePath,
        imageOriginalName: predictions.imageOriginalName,
        predictedClass: predictions.predictedClass,
        confidenceScore: predictions.confidenceScore,
        topPredictions: predictions.topPredictions,
        rawResult: predictions.rawResult,
        predictionStatus: predictions.predictionStatus,
        createdAt: predictions.createdAt,
        cropName: diseases.cropName,
        diseaseName: diseases.diseaseName,
        isHealthy: diseases.isHealthy,
      })
      .from(predictions)
      .leftJoin(diseases, eq(predictions.diseaseId, diseases.id))
      .where(eq(predictions.userId, userId))
      .orderBy(desc(predictions.createdAt))
      .limit(limit);
  }
}

export const predictionRepository = new PredictionRepository();

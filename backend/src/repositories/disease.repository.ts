import { eq, asc } from 'drizzle-orm';
import { db } from '../db';
import { diseases, Disease, NewDisease } from '../db/schema';

export class DiseaseRepository {
  async findAll(): Promise<Disease[]> {
    return db
      .select()
      .from(diseases)
      .orderBy(asc(diseases.cropName), asc(diseases.diseaseName));
  }

  async findById(id: string): Promise<Disease | undefined> {
    const [disease] = await db
      .select()
      .from(diseases)
      .where(eq(diseases.id, id))
      .limit(1);
    return disease;
  }

  async findByClassName(className: string): Promise<Disease | undefined> {
    const [disease] = await db
      .select()
      .from(diseases)
      .where(eq(diseases.className, className))
      .limit(1);
    return disease;
  }

  async upsertDisease(data: NewDisease): Promise<Disease> {
    const [disease] = await db
      .insert(diseases)
      .values(data)
      .onConflictDoUpdate({
        target: diseases.className,
        set: {
          cropName: data.cropName,
          diseaseName: data.diseaseName,
          isHealthy: data.isHealthy,
          description: data.description,
          symptoms: data.symptoms,
          causes: data.causes,
          treatment: data.treatment,
          prevention: data.prevention,
          severity: data.severity,
          affectedParts: data.affectedParts,
          updatedAt: new Date(),
        },
      })
      .returning();
    return disease;
  }

  async getAllCropNames(): Promise<string[]> {
    const result = await db
      .selectDistinct({ cropName: diseases.cropName })
      .from(diseases)
      .orderBy(asc(diseases.cropName));
    return result.map((r) => r.cropName).filter(Boolean);
  }
}

export const diseaseRepository = new DiseaseRepository();

import fs from 'fs';
import path from 'path';
import axios from 'axios';
import FormData from 'form-data';
import { ML_PREDICT_ENDPOINT, ML_SERVICE_URL } from '../config/ml.config';
import { diseaseRepository, DiseaseRepository } from '../repositories/disease.repository';
import { predictionRepository, PredictionRepository } from '../repositories/prediction.repository';
import { Disease, Prediction } from '../db/schema';

export interface DetectionResult {
  id: string;
  predictedClass: string;
  confidenceScore: number;
  imagePath: string;
  createdAt: Date;
  diseaseInfo: {
    id: string;
    className: string;
    cropName: string;
    diseaseName: string;
    isHealthy: boolean;
    description: string | null;
    symptoms: string[] | null;
    causes: string | null;
    treatment: string[] | null;
    prevention: string[] | null;
    severity: string | null;
    affectedParts: string[] | null;
  };
  topPredictions: Array<{ class: string; confidence: number }>;
}

export function parsePlantVillageClassName(className: string): {
  crop: string;
  disease: string;
  isHealthy: boolean;
} {
  const parts = className.split('___');
  let crop = 'Unknown Crop';
  let disease = className;
  let isHealthy = false;

  if (parts.length >= 2) {
    crop = parts[0].replace(/_/g, ' ').replace(/\(.*\)/, '').trim();
    disease = parts[1].replace(/_/g, ' ').trim();
  } else {
    disease = className.replace(/_/g, ' ').trim();
  }

  isHealthy =
    disease.toLowerCase().includes('healthy') ||
    className.toLowerCase().includes('healthy');

  return { crop, disease, isHealthy };
}

export class DetectionService {
  constructor(
    private diseaseRepo: DiseaseRepository = diseaseRepository,
    private predictionRepo: PredictionRepository = predictionRepository
  ) {}

  async detectDisease(
    userId: string,
    imagePath: string,
    originalName: string
  ): Promise<DetectionResult> {
    // 1. Verify image file exists on disk
    const absoluteImagePath = path.isAbsolute(imagePath)
      ? imagePath
      : path.resolve(process.cwd(), imagePath);

    if (!fs.existsSync(absoluteImagePath)) {
      const error: any = new Error(`Image file not found at ${imagePath}`);
      error.statusCode = 404;
      throw error;
    }

    // 2. Build multipart form-data with a readable stream and POST to ML service
    let mlResponseData: any;
    try {
      const formData = new FormData();
      formData.append('image', fs.createReadStream(absoluteImagePath), {
        filename: path.basename(absoluteImagePath),
        contentType: 'image/jpeg',
      });

      const response = await axios.post(ML_PREDICT_ENDPOINT, formData, {
        headers: formData.getHeaders(),
        timeout: 45000,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });

      // ML service wraps payload: { status: "success", data: { class_name, confidence, ... } }
      mlResponseData = response.data?.data || response.data;
    } catch (error: any) {
      if (
        error.code === 'ECONNREFUSED' ||
        error.code === 'ENOTFOUND' ||
        error.code === 'ETIMEDOUT'
      ) {
        const err: any = new Error(
          `ML prediction service is currently unavailable. Please ensure the ML service is running at ${ML_SERVICE_URL}`
        );
        err.statusCode = 503;
        err.isMlServiceError = true;
        throw err;
      }
      if (error.response) {
        const status = error.response.status;
        const msg =
          error.response.data?.message ||
          error.response.data?.error ||
          'ML prediction failed';
        const err: any = new Error(`ML Service Error (${status}): ${msg}`);
        err.statusCode = status >= 500 ? 502 : status;
        throw err;
      }
      throw error;
    }

    // 3. Parse ML response — the ML service returns:
    //    class_name, confidence, top_predictions, disease_info
    const predictedClass =
      mlResponseData.class_name ||
      mlResponseData.predicted_class ||
      mlResponseData.predictedClass ||
      mlResponseData.prediction ||
      'Unknown';

    const rawConfidence =
      mlResponseData.confidence !== undefined
        ? mlResponseData.confidence
        : mlResponseData.confidence_score !== undefined
        ? mlResponseData.confidence_score
        : mlResponseData.score ?? 0;

    const confidenceScore = Number(rawConfidence).toFixed(4);

    const topPredictions: Array<{ class: string; confidence: number }> =
      mlResponseData.top_predictions ||
      mlResponseData.topPredictions ||
      [
        {
          class: predictedClass,
          confidence: Number(rawConfidence),
        },
      ];

    const info = mlResponseData.disease_info || mlResponseData.info || {};
    const parsed = parsePlantVillageClassName(predictedClass);

    const cropName = info.crop || info.crop_name || info.cropName || parsed.crop;
    const diseaseName = info.disease || info.disease_name || info.diseaseName || parsed.disease;
    const isHealthy =
      info.is_healthy !== undefined
        ? Boolean(info.is_healthy)
        : parsed.isHealthy;

    const description =
      info.description ||
      (isHealthy
        ? `The ${cropName} crop appears healthy with no visible signs of disease.`
        : `Symptoms of ${diseaseName} detected on ${cropName}.`);

    const symptoms =
      info.symptoms ||
      (isHealthy
        ? ['Healthy green foliage', 'Normal growth patterns', 'No visible lesions']
        : ['Leaf discoloration', 'Lesions or spots', 'Stunted growth']);

    const causes =
      info.causes ||
      (isHealthy
        ? 'Optimal growing conditions and good crop management.'
        : 'Pathogenic infection caused by fungi, bacteria, or environmental stress.');

    const treatment =
      info.treatment ||
      (isHealthy
        ? ['Continue standard watering and nutrient schedule.']
        : [
            'Isolate and remove heavily infected plant matter.',
            'Apply targeted fungicides or organic treatments.',
            'Optimize soil drainage and avoid overwatering.',
          ]);

    const prevention =
      info.prevention || [
        'Practice proper crop rotation.',
        'Use certified disease-resistant seeds.',
        'Maintain proper plant spacing for airflow.',
        'Avoid wetting foliage during irrigation.',
      ];

    const severity =
      info.severity || (isHealthy ? 'none' : 'moderate');

    const affectedParts =
      info.affected_parts || info.affectedParts || ['Leaves'];

    // 4. Find or upsert disease record in DB
    const disease = await this.diseaseRepo.upsertDisease({
      className: predictedClass,
      cropName,
      diseaseName,
      isHealthy,
      description,
      symptoms,
      causes,
      treatment,
      prevention,
      severity,
      affectedParts,
    });

    // Relative path for database storage (use forward slashes)
    const relativeImagePath = imagePath.replace(/\\/g, '/');

    // 5. Create prediction record in DB
    const prediction = await this.predictionRepo.createPrediction({
      userId,
      diseaseId: disease.id,
      imagePath: relativeImagePath,
      imageOriginalName: originalName,
      predictedClass,
      confidenceScore,
      topPredictions,
      rawResult: mlResponseData,
      predictionStatus: 'completed',
    });

    // 6. Return result shaped exactly as the frontend expects
    return {
      id: prediction.id,
      predictedClass: prediction.predictedClass || predictedClass,
      confidenceScore: Number(prediction.confidenceScore || confidenceScore),
      imagePath: prediction.imagePath,
      createdAt: prediction.createdAt,
      diseaseInfo: {
        id: disease.id,
        className: disease.className,
        cropName: disease.cropName,
        diseaseName: disease.diseaseName,
        isHealthy: disease.isHealthy,
        description: disease.description,
        symptoms: disease.symptoms,
        causes: disease.causes,
        treatment: disease.treatment,
        prevention: disease.prevention,
        severity: disease.severity,
        affectedParts: disease.affectedParts,
      },
      topPredictions,
    };
  }
}

export const detectionService = new DetectionService();

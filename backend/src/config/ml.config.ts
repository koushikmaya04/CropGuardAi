import { config } from './env';

export const ML_SERVICE_URL = config.ml.serviceUrl;
export const ML_PREDICT_ENDPOINT = `${ML_SERVICE_URL}/ml/predict`;
export const ML_HEALTH_ENDPOINT = `${ML_SERVICE_URL}/ml/health`;

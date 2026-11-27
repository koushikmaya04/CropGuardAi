import express from 'express';
import cors from 'cors';
import path from 'path';
import { authRoutes } from './routes/auth.routes';
import { detectionRoutes } from './routes/detection.routes';
import { diseaseRoutes } from './routes/disease.routes';
import { dashboardRoutes } from './routes/dashboard.routes';
import { errorMiddleware } from './middleware/error.middleware';
import { generalLimiter } from './middleware/rate-limit.middleware';
import { config } from './config/env';

const app = express();

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);

// Serve uploaded files statically
const uploadStaticPath = path.isAbsolute(config.upload.dir)
  ? config.upload.dir
  : path.resolve(process.cwd(), config.upload.dir);
app.use('/uploads', express.static(uploadStaticPath));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'AI Crop Disease Detection API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/detection', detectionRoutes);
app.use('/api/diseases', diseaseRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use(errorMiddleware);

export { app };

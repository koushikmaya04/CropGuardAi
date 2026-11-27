import { app } from './app';
import { config } from './config/env';
import { pool } from './db';

async function startServer() {
  try {
    // Test DB connection
    await pool.query('SELECT NOW()');
    console.log('✅ Database connected successfully');

    app.listen(config.server.port, () => {
      console.log(`🚀 Server running on http://localhost:${config.server.port}`);
      console.log(`📡 Environment: ${config.server.nodeEnv}`);
      console.log(`🤖 ML Service: ${config.ml.serviceUrl}`);
      console.log(`📁 Upload Directory: ${config.upload.dir}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

import env from '../config/env.js';
import { getDatabaseState } from '../config/db.js';

export const getHealthStatus = (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'house-rental-system-api',
    environment: env.nodeEnv,
    database: getDatabaseState(),
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
};

import express from 'express';
import { getDatabaseHealth } from '../config/db.js';
import { sendSuccess } from '../utils/ApiResponse.js';

const router = express.Router();

router.get('/', (req, res) => {
  const dbHealth = getDatabaseHealth();
  const isHealthy = dbHealth.status === 'connected';

  if (!isHealthy) {
    return res.status(503).json({
      success: false,
      message: 'Service degraded: database unavailable',
      data: {
        apiStatus: 'degraded',
        databaseStatus: dbHealth.status,
        timestamp: new Date().toISOString(),
      },
    });
  }

  return sendSuccess(res, 200, 'GuildForge API is healthy', {
    apiStatus: 'ok',
    databaseStatus: dbHealth.status,
    timestamp: new Date().toISOString(),
  });
});

export default router;

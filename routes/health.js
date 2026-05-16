const express   = require('express');
const sequelize = require('../config/database');
const cache     = require('../config/cache');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: System
 *     description: Health-check та статус системи
 *
 * /health:
 *   get:
 *     summary: Health-check ендпоінт для моніторингу
 *     tags: [System]
 *     responses:
 *       200: { description: Сервіс працює }
 *       503: { description: Сервіс недоступний }
 */
router.get('/', async (req, res) => {
  const health = {
    status:     'ok',
    uptime:     `${Math.floor(process.uptime())}с`,
    timestamp:  new Date().toISOString(),
    services:   {},
  };

  try {
    await sequelize.authenticate();
    health.services.database = { status: 'ok', dialect: sequelize.getDialect() };
  } catch (err) {
    health.services.database = { status: 'error', error: err.message };
    health.status = 'degraded';
  }

  health.services.cache = { status: 'ok', stats: cache.stats() };

  health.memory = {
    heapUsedMB: (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2),
    rssMB:      (process.memoryUsage().rss      / 1024 / 1024).toFixed(2),
  };

  res.status(health.status === 'ok' ? 200 : 503).json(health);
});

module.exports = router;

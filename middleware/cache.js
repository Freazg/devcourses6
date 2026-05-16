const cache = require('../config/cache');

const cacheMiddleware = (ttl = 60) => (req, res, next) => {
  if (req.method !== 'GET') return next();

  const key    = req.originalUrl;
  const cached = cache.get(key);

  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    return res.json(cached);
  }

  res.setHeader('X-Cache', 'MISS');
  const orig = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode < 400) cache.set(key, body, ttl);
    return orig(body);
  };
  next();
};

const invalidate = (...keys) => keys.forEach(k => cache.del(k));

module.exports = { cacheMiddleware, invalidate };

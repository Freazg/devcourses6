const NodeCache = require('node-cache');

const cache = new NodeCache({
  stdTTL:     Number(process.env.CACHE_TTL) || 60,
  checkperiod: 30,
  useClones:   false,
});

module.exports = {
  get:   (key)         => cache.get(key),
  set:   (key, value, ttl) => cache.set(key, value, ttl),
  del:   (key)         => cache.del(key),
  flush: ()            => cache.flushAll(),
  stats: ()            => cache.getStats(),
};

const logger = require('../config/logger');

const errorHandler = (err, req, res, next) => {
  const status = err.status || (err.name === 'SequelizeValidationError' ? 400 : 500);

  if (status >= 500) logger.error(`${req.method} ${req.originalUrl} — ${err.message}`);

  res.status(status).json({
    error: err.message || 'Internal Server Error',
    code:  err.name || 'ServerError',
    ...(err.errors && { details: err.errors.map(e => ({ field: e.path, message: e.message })) }),
  });
};

const notFound = (req, res) =>
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });

module.exports = { errorHandler, notFound };

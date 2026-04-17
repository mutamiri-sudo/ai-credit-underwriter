import { logger } from '../utils/logger.js';

export function errorHandler(err, req, res, _next) {
  logger.error('unhandled', { id: req.id, message: err.message, stack: err.stack });
  res.status(err.status || 500).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'Something went wrong',
    requestId: req.id,
  });
}

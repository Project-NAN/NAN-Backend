import { ApiError, notFound } from '../common/errors.js';

export function notFoundHandler(_req, _res, next) {
  next(notFound('Endpoint not found'));
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof ApiError) {
    return res.status(error.status).json({
      error: { code: error.code, message: error.message, ...(error.details ?? {}) },
    });
  }
  // Malformed or oversized JSON bodies from express.json()
  if (error.expose && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: { code: 'invalid', message: 'Invalid request body' } });
  }
  console.error(error);
  res.status(500).json({ error: { code: 'internal', message: 'Internal server error' } });
}

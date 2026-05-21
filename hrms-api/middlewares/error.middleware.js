import { error } from '../utils/response.js';

export function notFound(req, res) {
  return error(res, `Route ${req.method} ${req.originalUrl} not found`, 404);
}

export function errorHandler(err, req, res, _next) {
  console.error(err);
  const status = err.status || 500;
  return error(res, err.message || 'Internal server error', status);
}

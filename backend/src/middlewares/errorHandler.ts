import type { Request, Response, NextFunction } from 'express';
import { createError } from '../helpers/response';
import { resolveHttpMessage, resolveHttpStatus } from '../utils/httpErrors';
import { logger } from '../utils/logger';

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  const status = resolveHttpStatus(err);
  const message = resolveHttpMessage(err);

  if (status >= 500) {
    logger.error('Unhandled server error', err, { requestId: req.requestId ?? null, path: req.originalUrl, method: req.method });
  }

  res.status(status).json({ ...createError(message), requestId: req.requestId ?? null });
}

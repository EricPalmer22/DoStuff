import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import type { ApiError } from '../../shared/social.ts';

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const notFound = () => new HttpError(404, 'Not found');

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const body: ApiError = { error: 'Internal server error' };
  let status = 500;
  if (err instanceof HttpError) {
    status = err.status;
    body.error = err.message;
  } else if (err instanceof ZodError) {
    const issue = err.issues[0];
    status = 400;
    body.error = issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message;
  } else if (typeof err.status === 'number' && err.status < 500) {
    // Body parser errors such as invalid JSON or a body over the size limit.
    status = err.status;
    body.error = err.message;
  } else {
    console.error(err);
  }
  res.status(status).json(body);
};

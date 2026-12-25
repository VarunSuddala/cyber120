import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError.js';

export function notFound(_request: Request, response: Response) {
  response.status(404).json({ error: { code: 'NOT_FOUND', message: 'The requested API route was not found.' } });
}

export function errorHandler(error: unknown, _request: Request, response: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    response.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Check the submitted fields.', fields: error.flatten().fieldErrors } });
    return;
  }
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: { code: error.code, message: error.message } });
    return;
  }
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
    response.status(409).json({ error: { code: 'ALREADY_EXISTS', message: 'A record with those details already exists.' } });
    return;
  }
  if (typeof error === 'object' && error !== null && 'name' in error && error.name === 'ValidationError') {
    response.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'The submitted data is invalid.' } });
    return;
  }
  if (typeof error === 'object' && error !== null && 'name' in error && error.name === 'CastError') {
    response.status(400).json({ error: { code: 'INVALID_IDENTIFIER', message: 'A supplied identifier is invalid.' } });
    return;
  }
  console.error('Unhandled API error:', error);
  response.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred.' } });
}

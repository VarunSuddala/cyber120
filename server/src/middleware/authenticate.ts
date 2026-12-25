import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { HttpError } from '../utils/httpError.js';

const issuer = 'cybertrack120-api';
const audience = 'cybertrack120-web';

export function createAccessToken(userId: string): string {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new Error('JWT_ACCESS_SECRET is required');
  return jwt.sign({}, secret, { subject: userId, issuer, audience, expiresIn: '7d' });
}

export function authenticate(request: Request, _response: Response, next: NextFunction) {
  const token = request.cookies?.cybertrack_session;
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!token || !secret) return next(new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.'));
  try {
    const payload = jwt.verify(token, secret, { issuer, audience });
    if (typeof payload === 'string' || !payload.sub) throw new Error('Invalid token subject');
    request.auth = { userId: payload.sub };
    next();
  } catch {
    next(new HttpError(401, 'UNAUTHENTICATED', 'Your session has expired. Sign in again.'));
  }
}

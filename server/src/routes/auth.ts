import { Router, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, createAccessToken } from '../middleware/authenticate.js';
import { User } from '../models/identity.js';
import { registerUser, publicUser, verifyLogin } from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';
import { loginSchema, registerSchema } from '../validators/auth.js';

export const authRouter = Router();

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many sign-in attempts. Try again later.' } },
});

function setSessionCookie(response: Response, token: string) {
  const production = process.env.NODE_ENV === 'production';
  response.cookie('cybertrack_session', token, {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

authRouter.post('/register', authRateLimit, asyncHandler(async (request, response) => {
  const input = registerSchema.parse(request.body);
  const user = await registerUser(input);
  setSessionCookie(response, createAccessToken(user.id));
  response.status(201).json({ user: publicUser(user) });
}));

authRouter.post('/login', authRateLimit, asyncHandler(async (request, response) => {
  const input = loginSchema.parse(request.body);
  const user = await verifyLogin(input.email, input.password);
  setSessionCookie(response, createAccessToken(user.id));
  response.status(200).json({ user: publicUser(user) });
}));

authRouter.post('/logout', (_request, response) => {
  response.clearCookie('cybertrack_session', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });
  response.status(204).end();
});

authRouter.get('/me', authenticate, asyncHandler(async (request, response) => {
  const user = await User.findById(request.auth!.userId);
  if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'Your account is no longer available.');
  response.json({ user: publicUser(user) });
}));

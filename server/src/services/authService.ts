import bcrypt from 'bcryptjs';
import { User } from '../models/identity.js';
import { HttpError } from '../utils/httpError.js';

const passwordCost = 12;
const dummyPasswordHash = bcrypt.hashSync('cybertrack-invalid-login-hash', passwordCost);

export async function registerUser(input: { name: string; email: string; password: string }) {
  const existing = await User.exists({ email: input.email });
  if (existing) throw new HttpError(409, 'EMAIL_IN_USE', 'An account with this email already exists.');
  const passwordHash = await bcrypt.hash(input.password, passwordCost);
  const user = await User.create({ name: input.name, email: input.email, passwordHash });
  return user;
}

export async function verifyLogin(email: string, password: string) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = await bcrypt.compare(password, user?.passwordHash ?? dummyPasswordHash).catch(() => false);
  if (!user || !valid) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  return user;
}

export function publicUser(user: { id: string; name: string; email: string; avatar?: string; studyPlanStartDate?: Date; timeZone?: string; createdAt?: Date }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar ?? '',
    studyPlanStartDate: user.studyPlanStartDate ?? null,
    timeZone: user.timeZone ?? 'UTC',
    createdAt: user.createdAt ?? null,
  };
}

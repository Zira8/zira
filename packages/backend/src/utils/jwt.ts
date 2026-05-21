import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { env } from '../config/env';
import { AuthenticatedUser, TokenPayload } from '../types';

const signToken = (payload: TokenPayload, secret: Secret, expiresIn: string): string => {
  const options: SignOptions = { expiresIn: expiresIn as SignOptions['expiresIn'] };
  return jwt.sign(payload, secret, options);
};

export const generateAccessToken = (user: Pick<AuthenticatedUser, 'id' | 'email' | 'role'>): string => {
  return signToken({ sub: user.id, email: user.email, role: user.role, type: 'access' }, env.JWT_SECRET, env.JWT_EXPIRES_IN);
};

export const generateRefreshToken = (user: Pick<AuthenticatedUser, 'id' | 'email' | 'role'>): string => {
  return signToken({ sub: user.id, email: user.email, role: user.role, type: 'refresh' }, env.JWT_REFRESH_SECRET, env.JWT_REFRESH_EXPIRES_IN);
};

export const verifyToken = (token: string, type: 'access' | 'refresh' = 'access'): TokenPayload => {
  const secret = type === 'refresh' ? env.JWT_REFRESH_SECRET : env.JWT_SECRET;
  const decoded = jwt.verify(token, secret) as TokenPayload;
  if (decoded.type !== type) {
    throw new Error('Invalid token type');
  }
  return decoded;
};

export const isAdminRole = (role: UserRole): boolean => role === UserRole.ADMIN || role === UserRole.SUPER_ADMIN;

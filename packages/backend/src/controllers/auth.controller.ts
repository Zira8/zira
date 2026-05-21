import { Request, Response, NextFunction } from 'express';
import { ApiResponse, AppError } from '../types';
import { authService } from '../services/auth.service';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
const phoneRegex = /^[+]?[-0-9\s]{8,20}$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const stringBody = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const authTokenFromHeader = (req: Request): string | undefined => req.header('Authorization')?.startsWith('Bearer ') ? req.header('Authorization')?.slice(7).trim() : undefined;
const fileUrl = (req: Request): string | undefined => req.file ? `/uploads/${req.file.filename}` : undefined;

export const register = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    const fullName = stringBody(req.body.fullName);
    const username = stringBody(req.body.username);
    const email = stringBody(req.body.email).toLowerCase();
    const phone = stringBody(req.body.phone);
    const password = stringBody(req.body.password);
    const bankName = stringBody(req.body.bankName);
    const accountNumber = stringBody(req.body.accountNumber);
    const accountHolder = stringBody(req.body.accountHolder);
    const referralCode = stringBody(req.body.referralCode);
    const profilePicture = fileUrl(req) ?? stringBody(req.body.profilePicture);
    const bio = stringBody(req.body.bio);

    const errors = [
      !fullName ? 'Full name is required' : null,
      !usernameRegex.test(username) ? 'Username must be 3-30 characters and contain only letters, numbers, and underscores' : null,
      !emailRegex.test(email) ? 'Valid email is required' : null,
      !phoneRegex.test(phone) ? 'Valid phone is required' : null,
      !passwordRegex.test(password) ? 'Password must be at least 8 characters and include a letter and number' : null,
      !bankName ? 'Bank name is required' : null,
      !accountNumber ? 'Account number is required' : null,
      !accountHolder ? 'Account holder is required' : null,
    ].filter((error): error is string => Boolean(error));

    if (errors.length > 0) throw new AppError('Validation failed', 400, errors);

    const result = await authService.register({
      fullName,
      username,
      email,
      phone,
      password,
      referralCode: referralCode || undefined,
      profilePicture: profilePicture || undefined,
      bio: bio || undefined,
      bankName,
      accountNumber,
      accountHolder,
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });

    res.status(201).json({ success: true, data: result, message: 'Registration successful' });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    const identifier = stringBody(req.body.identifier || req.body.email || req.body.username);
    const password = stringBody(req.body.password);
    const errors = [!identifier ? 'Email or username is required' : null, !password ? 'Password is required' : null].filter((error): error is string => Boolean(error));
    if (errors.length > 0) throw new AppError('Validation failed', 400, errors);

    const result = await authService.login({ identifier, password, ipAddress: req.ip, userAgent: req.header('user-agent') });
    res.json({ success: true, data: result, message: 'Login successful' });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    const refreshToken = stringBody(req.body.refreshToken);
    if (!refreshToken) throw new AppError('Refresh token is required', 400);
    const tokens = await authService.refresh(refreshToken);
    res.json({ success: true, data: { tokens }, message: 'Token refreshed' });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    const identifier = stringBody(req.body.email || req.body.username || req.body.identifier);
    if (!identifier) throw new AppError('Email or username is required', 400);
    const data = await authService.forgotPassword(identifier);
    res.json({ success: true, data, message: 'Password reset token generated' });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    const token = stringBody(req.body.token);
    const password = stringBody(req.body.password);
    const errors = [!token ? 'Token is required' : null, !passwordRegex.test(password) ? 'Password must be at least 8 characters and include a letter and number' : null].filter((error): error is string => Boolean(error));
    if (errors.length > 0) throw new AppError('Validation failed', 400, errors);
    await authService.resetPassword(token, password);
    res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    const token = stringBody(req.body.token);
    if (!token) throw new AppError('Token is required', 400);
    await authService.verifyEmail(token);
    res.json({ success: true, message: 'Email verified' });
  } catch (error) {
    next(error);
  }
};

export const verifyPhone = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    const otp = stringBody(req.body.otp);
    if (!otp) throw new AppError('OTP is required', 400);
    await authService.verifyPhone(req.user.id, otp);
    res.json({ success: true, message: 'Phone verified' });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    await authService.logout(authTokenFromHeader(req), req.user?.id);
    res.json({ success: true, message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
};

export const me = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    const user = await authService.getMe(req.user.id);
    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    const fullName = stringBody(req.body.fullName);
    const bio = stringBody(req.body.bio);
    const whatsapp = stringBody(req.body.whatsapp);
    const profilePicture = fileUrl(req) ?? stringBody(req.body.profilePicture);

    if (fullName && fullName.length < 2) throw new AppError('Full name must be at least 2 characters', 400);

    const user = await authService.updateProfile(req.user.id, {
      fullName: fullName || undefined,
      bio: bio || undefined,
      whatsapp: whatsapp || undefined,
      profilePicture: profilePicture || undefined,
    });
    res.json({ success: true, data: { user }, message: 'Profile updated' });
  } catch (error) {
    next(error);
  }
};

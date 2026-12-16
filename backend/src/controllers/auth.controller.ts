import type { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import {
  getSessionProfile,
  loginStaff,
  loginUser,
  refreshStaffSession,
} from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getAuthCookieOptions } from '../utils/jwt.js';
import { sendSuccess } from '../utils/response.js';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const userLoginSchema = z.object({
  username: z.string().trim().min(3).max(40),
  password: z.string().min(8).max(128),
});

const ACCESS_COOKIE_MAX_AGE = 15 * 60 * 1000;
const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;
  const result = await loginStaff(email, password);

  res.cookie('accessToken', result.accessToken, getAuthCookieOptions(ACCESS_COOKIE_MAX_AGE));
  res.cookie('refreshToken', result.refreshToken, getAuthCookieOptions(REFRESH_COOKIE_MAX_AGE));

  sendSuccess(res, { user: result.user });
});

export const userLogin = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body as z.infer<typeof userLoginSchema>;
  const result = await loginUser(username, password);

  res.cookie('accessToken', result.accessToken, getAuthCookieOptions(ACCESS_COOKIE_MAX_AGE));
  res.cookie('refreshToken', result.refreshToken, getAuthCookieOptions(REFRESH_COOKIE_MAX_AGE));

  sendSuccess(res, { username: result.username });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken as string | undefined;

  if (!token) {
    throw new AppError(401, 'MISSING_REFRESH_TOKEN', 'Refresh session not found');
  }

  const tokens = await refreshStaffSession(token);

  res.cookie('accessToken', tokens.accessToken, getAuthCookieOptions(ACCESS_COOKIE_MAX_AGE));
  res.cookie('refreshToken', tokens.refreshToken, getAuthCookieOptions(REFRESH_COOKIE_MAX_AGE));

  sendSuccess(res, { refreshed: true });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie('accessToken', getAuthCookieOptions(0));
  res.clearCookie('refreshToken', getAuthCookieOptions(0));
  sendSuccess(res, { loggedOut: true });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }

  const profile = await getSessionProfile(req.user.id);
  sendSuccess(res, { user: profile });
});

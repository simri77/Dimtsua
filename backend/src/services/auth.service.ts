import bcrypt from 'bcrypt';
import { AppError } from '../middleware/errorHandler.js';
import { User } from '../models/User.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

export async function loginStaff(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user || !user.isActive) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const payload = {
    sub: user._id.toString(),
    role: user.role,
    organizationId: user.organizationId?.toString(),
  };

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId?.toString() ?? null,
    },
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

export async function refreshStaffSession(refreshToken: string) {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh session is invalid or expired');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    throw new AppError(401, 'ACCOUNT_INACTIVE', 'Account is inactive or unavailable');
  }

  const payload = {
    sub: user._id.toString(),
    role: user.role,
    organizationId: user.organizationId?.toString(),
  };

  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

export async function getStaffProfile(userId: string) {
  const user = await User.findById(userId).populate('organizationId', 'name status').lean();
  if (!user || !user.isActive) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Staff profile not found');
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    organization: user.organizationId ?? null,
  };
}

export async function getSessionProfile(userId: string) {
  const user = await User.findById(userId).populate('organizationId', 'name status').lean();
  if (!user || !user.isActive) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User session not found');
  }

  if (user.role === 'user') {
    return {
      id: user._id.toString(),
      username: user.username,
      role: 'user',
    };
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    organization: user.organizationId ?? null,
  };
}

export async function loginUser(username: string, password: string) {
  const user = await User.findOne({
    username: username.toLowerCase().trim(),
    role: 'user',
  }).select('+passwordHash');

  if (!user || !user.isActive) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid username or password');
  }

  const matches = await bcrypt.compare(password, user.passwordHash);

  if (!matches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid username or password');
  }

  const payload = {
    sub: user._id.toString(),
    role: 'user' as const,
  };

  return {
    username: user.username,
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

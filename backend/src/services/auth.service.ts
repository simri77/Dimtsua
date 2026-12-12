import bcrypt from 'bcrypt';
import { AppError } from '../middleware/errorHandler.js';
import { User } from '../models/User.js';
import { Organization } from '../models/Organization.js';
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

  if (user.role !== 'admin' && user.organizationId) {
    const organization = await Organization.findById(user.organizationId).select('status').lean();
    if (!organization || organization.status === 'suspended' || organization.status === 'rejected') {
      throw new AppError(403, 'ORGANIZATION_UNAVAILABLE', 'Organization is unavailable');
    }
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
      mustChangePassword: user.mustChangePassword,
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

  if (user.role !== 'admin' && user.organizationId) {
    const organization = await Organization.findById(user.organizationId).select('status').lean();
    if (!organization || organization.status === 'suspended' || organization.status === 'rejected') {
      throw new AppError(403, 'ORGANIZATION_UNAVAILABLE', 'Organization is unavailable');
    }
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
    mustChangePassword: user.mustChangePassword,
  };
}

export async function changeStaffPassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || !user.isActive) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Staff profile not found');
  }
  if (newPassword.length < 10) {
    throw new AppError(400, 'INVALID_PASSWORD', 'New password must be at least 10 characters');
  }
  if (newPassword === currentPassword) {
    throw new AppError(400, 'PASSWORD_UNCHANGED', 'New password must differ from the current password');
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Current password is incorrect');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.mustChangePassword = false;
  await user.save();
  return { passwordChanged: true };
}

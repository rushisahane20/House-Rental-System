import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import { AUTH_COOKIE_NAME } from '../middleware/authMiddleware.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s()-]{10,15}$/;
const ALLOWED_SIGNUP_ROLES = new Set(['tenant', 'owner']);

const buildCookieOptions = (rememberMe = false) => {
  const days = rememberMe ? 30 : 7;
  return {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    maxAge: days * 24 * 60 * 60 * 1000,
    path: '/',
  };
};

const signToken = (user, rememberMe = false) =>
  jwt.sign({ id: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: rememberMe ? '30d' : env.jwtExpire,
  });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  profileImage: user.profileImage,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
});

export const register = async (req, res, next) => {
  try {
    const {
      name = '',
      email = '',
      phone = '',
      password = '',
      confirmPassword,
      role = 'tenant',
    } = req.body;

    const trimmedName = String(name).trim();
    const normalizedEmail = String(email).trim().toLowerCase();
    const trimmedPhone = String(phone).trim();
    const normalizedRole = String(role).trim().toLowerCase();

    if (!trimmedName || trimmedName.length < 2) {
      const error = new Error('Full name must be at least 2 characters.');
      error.statusCode = 400;
      return next(error);
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      const error = new Error('Please provide a valid email address.');
      error.statusCode = 400;
      return next(error);
    }

    if (!PHONE_REGEX.test(trimmedPhone)) {
      const error = new Error('Please provide a valid mobile number (10-15 digits).');
      error.statusCode = 400;
      return next(error);
    }

    if (typeof password !== 'string' || password.length < 8) {
      const error = new Error('Password must be at least 8 characters long.');
      error.statusCode = 400;
      return next(error);
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      const error = new Error('Passwords do not match.');
      error.statusCode = 400;
      return next(error);
    }

    const safeRole = ALLOWED_SIGNUP_ROLES.has(normalizedRole)
      ? normalizedRole
      : 'tenant';

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const error = new Error('An account with this email already exists.');
      error.statusCode = 409;
      return next(error);
    }

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      phone: trimmedPhone,
      password,
      role: safeRole,
    });

    const token = signToken(user, false);
    res.cookie(AUTH_COOKIE_NAME, token, buildCookieOptions(false));

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email = '', password = '', rememberMe = false } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail) || !password) {
      const error = new Error('Please provide a valid email and password.');
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      return next(error);
    }

    if (user.accountStatus === 'Inactive') {
      const error = new Error(
        'Your account has been deactivated. Please contact Rentify support.'
      );
      error.statusCode = 403;
      return next(error);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      return next(error);
    }

    const token = signToken(user, Boolean(rememberMe));
    res.cookie(AUTH_COOKIE_NAME, token, buildCookieOptions(Boolean(rememberMe)));

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
};

export const logout = (_req, res) => {
  res.cookie(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    expires: new Date(0),
    path: '/',
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, profileImage } = req.body;
    const updates = {};

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (trimmedName.length < 2) {
        const error = new Error('Full name must be at least 2 characters.');
        error.statusCode = 400;
        return next(error);
      }
      updates.name = trimmedName;
    }

    if (phone !== undefined) {
      const trimmedPhone = String(phone).trim();
      if (!PHONE_REGEX.test(trimmedPhone)) {
        const error = new Error('Please provide a valid mobile number (10-15 digits).');
        error.statusCode = 400;
        return next(error);
      }
      updates.phone = trimmedPhone;
    }

    if (profileImage !== undefined) {
      updates.profileImage = String(profileImage).trim();
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    return next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword = '', newPassword = '' } = req.body;

    if (!currentPassword || !newPassword) {
      const error = new Error('Current password and new password are required.');
      error.statusCode = 400;
      return next(error);
    }

    if (newPassword.length < 8) {
      const error = new Error('New password must be at least 8 characters long.');
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      const error = new Error('Current password is incorrect.');
      error.statusCode = 401;
      return next(error);
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

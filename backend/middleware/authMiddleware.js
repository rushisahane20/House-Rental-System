import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';

export const AUTH_COOKIE_NAME = 'rentify_token';

/**
 * Verifies the JWT from the HTTP-only cookie (or Bearer header fallback),
 * loads the authenticated user without password hash, and attaches it to req.user.
 */
export const protect = async (req, _res, next) => {
  try {
    let token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      const error = new Error('Not authorized. Please log in to continue.');
      error.statusCode = 401;
      return next(error);
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id);

    if (!user) {
      const error = new Error('User account no longer exists.');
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

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      const expiredError = new Error('Session expired. Please log in again.');
      expiredError.statusCode = 401;
      return next(expiredError);
    }
    if (error.name === 'JsonWebTokenError') {
      const invalidError = new Error('Invalid authentication token.');
      invalidError.statusCode = 401;
      return next(invalidError);
    }
    return next(error);
  }
};

/**
 * Restricts route access to users whose role is in the allowed list.
 */
export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    const error = new Error('You do not have permission to access this resource.');
    error.statusCode = 403;
    return next(error);
  }
  return next();
};

import { StatusCodes } from 'http-status-codes';
import { verifyAccessToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

export function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, error: { message: 'Missing token' } });
    }
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (err) {
    err.statusCode = StatusCodes.UNAUTHORIZED;
    next(err);
  }
}

export function requireRole(role) {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.sub).lean();
      if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, error: { message: 'User not found' } });
      if (user.role !== role) return res.status(StatusCodes.FORBIDDEN).json({ success: false, error: { message: 'Forbidden' } });
      next();
    } catch (err) {
      next(err);
    }
  };
}

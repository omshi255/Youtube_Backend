import crypto from 'crypto';
import { StatusCodes } from 'http-status-codes';
import Joi from 'joi';
import { User } from '../models/User.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

function setRefreshCookie(res, token, secure=false) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    sameSite: 'strict',
    secure,
    path: '/api/v1/auth/refresh',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export const AuthController = {
  register: async (req, res, next) => {
    try {
      const data = await registerSchema.validateAsync(req.body, { abortEarly: false, stripUnknown: true });
      const exists = await User.findOne({ $or: [{ email: data.email }, { username: data.username }] });
      if (exists) {
        return res.status(StatusCodes.CONFLICT).json({ success: false, error: { message: 'Email or username already in use' } });
      }
      const passwordHash = await hashPassword(data.password);
      const user = await User.create({ username: data.username, email: data.email, passwordHash });
      const sub = user._id.toString();
      const accessToken = signAccessToken({ sub, role: user.role });
      const jti = crypto.randomUUID();
      const refreshToken = signRefreshToken({ sub }, jti);
      await User.findByIdAndUpdate(sub, { $addToSet: { 'tokens.refreshJtis': jti } });
      setRefreshCookie(res, refreshToken, req.app.get('cookieSecure'));
      res.status(StatusCodes.CREATED).json({
        success: true,
        data: { accessToken, user: { id: sub, username: user.username, email: user.email, role: user.role } }
      });
    } catch (err) {
      if (err.isJoi) err.statusCode = 422;
      next(err);
    }
  },

  login: async (req, res, next) => {
    try {
      const data = await loginSchema.validateAsync(req.body, { abortEarly: false, stripUnknown: true });
      const user = await User.findOne({ email: data.email });
      if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, error: { message: 'Invalid credentials' } });
      const match = await comparePassword(data.password, user.passwordHash);
      if (!match) return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, error: { message: 'Invalid credentials' } });
      const sub = user._id.toString();
      const accessToken = signAccessToken({ sub, role: user.role });
      const jti = crypto.randomUUID();
      const refreshToken = signRefreshToken({ sub }, jti);
      await User.findByIdAndUpdate(sub, { $addToSet: { 'tokens.refreshJtis': jti } });
      setRefreshCookie(res, refreshToken, req.app.get('cookieSecure'));
      res.json({
        success: true,
        data: { accessToken, user: { id: sub, username: user.username, email: user.email, role: user.role } }
      });
    } catch (err) {
      if (err.isJoi) err.statusCode = 422;
      next(err);
    }
  },

  refresh: async (req, res, next) => {
    try {
      const token = req.cookies?.refreshToken;
      if (!token) return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, error: { message: 'Missing refresh token' } });
      const payload = verifyRefreshToken(token);
      const user = await User.findById(payload.sub);
      if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, error: { message: 'User not found' } });
      // token rotation: jti must be in allow-list
      if (!user.tokens.refreshJtis.includes(payload.jti)) {
        return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, error: { message: 'Refresh token no longer valid' } });
      }
      // rotate: remove old jti, add new one
      const newJti = crypto.randomUUID();
      await User.findByIdAndUpdate(user._id, {
        $pull: { 'tokens.refreshJtis': payload.jti },
        $addToSet: { 'tokens.refreshJtis': newJti }
      });
      const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role });
      const newRefresh = signRefreshToken({ sub: user._id.toString() }, newJti);
      setRefreshCookie(res, newRefresh, req.app.get('cookieSecure'));
      res.json({ success: true, data: { accessToken } });
    } catch (err) {
      err.statusCode = StatusCodes.UNAUTHORIZED;
      next(err);
    }
  },

  logout: async (req, res, next) => {
    try {
      const token = req.cookies?.refreshToken;
      if (token) {
        try {
          const payload = verifyRefreshToken(token);
          await User.findByIdAndUpdate(payload.sub, { $pull: { 'tokens.refreshJtis': payload.jti } });
        } catch {}
      }
      res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
      res.json({ success: true, data: { message: 'Logged out' } });
    } catch (err) {
      next(err);
    }
  }
};

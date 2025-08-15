import jwt from 'jsonwebtoken';
import { CONFIG } from '../config/index.js';

export function signAccessToken(payload) {
  return jwt.sign(payload, CONFIG.jwt.accessSecret, { expiresIn: CONFIG.jwt.accessExpires });
}

export function signRefreshToken(payload, jti) {
  // include a token id for rotation tracking
  return jwt.sign({ ...payload, jti }, CONFIG.jwt.refreshSecret, { expiresIn: CONFIG.jwt.refreshExpires });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, CONFIG.jwt.accessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, CONFIG.jwt.refreshSecret);
}
